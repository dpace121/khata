from collections import defaultdict
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Transaction, User
from ..schemas import (
    CategoryTotal,
    MonthTotal,
    Summary,
    TransactionCreate,
    TransactionOut,
    TransactionType,
    TransactionUpdate,
)

router = APIRouter(prefix="/api", tags=["transactions"])

MONTH_PATTERN = r"^\d{4}-(0[1-9]|1[0-2])$"


def month_bounds(month: str) -> tuple[date, date]:
    """Return [first day of month, first day of next month)."""
    year, mon = map(int, month.split("-"))
    start = date(year, mon, 1)
    end = date(year + 1, 1, 1) if mon == 12 else date(year, mon + 1, 1)
    return start, end


def shift_month(year: int, mon: int, delta: int) -> tuple[int, int]:
    idx = year * 12 + (mon - 1) + delta
    return idx // 12, idx % 12 + 1


def get_owned(db: Session, user: User, tx_id: int) -> Transaction:
    tx = db.get(Transaction, tx_id)
    if tx is None or tx.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Transaction not found.")
    return tx


@router.get("/transactions", response_model=list[TransactionOut])
def list_transactions(
    month: str | None = Query(default=None, pattern=MONTH_PATTERN),
    type: TransactionType | None = None,
    category: str | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    stmt = select(Transaction).where(Transaction.user_id == user.id)
    if month:
        start, end = month_bounds(month)
        stmt = stmt.where(Transaction.date >= start, Transaction.date < end)
    if type:
        stmt = stmt.where(Transaction.type == type)
    if category:
        stmt = stmt.where(Transaction.category == category)
    stmt = stmt.order_by(Transaction.date.desc(), Transaction.id.desc())
    return db.scalars(stmt).all()


@router.post("/transactions", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    data: TransactionCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tx = Transaction(user_id=user.id, **data.model_dump())
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


@router.put("/transactions/{tx_id}", response_model=TransactionOut)
def update_transaction(
    tx_id: int,
    data: TransactionUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tx = get_owned(db, user, tx_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is None and field != "note":
            continue
        setattr(tx, field, value.strip() if field == "category" else value)
    db.commit()
    db.refresh(tx)
    return tx


@router.delete("/transactions/{tx_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tx = get_owned(db, user, tx_id)
    db.delete(tx)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/summary", response_model=Summary)
def summary(
    month: str = Query(pattern=MONTH_PATTERN),
    months: int = Query(default=6, ge=1, le=24, description="How many months of trend to return"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    year, mon = map(int, month.split("-"))
    first_y, first_m = shift_month(year, mon, -(months - 1))
    trend_start = date(first_y, first_m, 1)
    _, month_end = month_bounds(month)

    rows = db.execute(
        select(Transaction.type, Transaction.amount, Transaction.category, Transaction.date).where(
            Transaction.user_id == user.id,
            Transaction.date >= trend_start,
            Transaction.date < month_end,
        )
    ).all()

    # Pre-fill every month so gaps show as zero.
    trend: dict[str, dict[str, float]] = {}
    for i in range(months):
        y, m = shift_month(first_y, first_m, i)
        trend[f"{y:04d}-{m:02d}"] = {"income": 0.0, "expense": 0.0}

    by_cat: dict[str, dict[str, float]] = {"income": defaultdict(float), "expense": defaultdict(float)}

    for tx_type, amount, category, tx_date in rows:
        key = f"{tx_date.year:04d}-{tx_date.month:02d}"
        trend[key][tx_type] += float(amount)
        if key == month:
            by_cat[tx_type][category] += float(amount)

    def ranked(d: dict[str, float]) -> list[CategoryTotal]:
        return [CategoryTotal(category=c, total=round(t, 2)) for c, t in sorted(d.items(), key=lambda x: -x[1])]

    income = round(trend[month]["income"], 2)
    expense = round(trend[month]["expense"], 2)
    return Summary(
        month=month,
        income=income,
        expense=expense,
        balance=round(income - expense, 2),
        expense_by_category=ranked(by_cat["expense"]),
        income_by_category=ranked(by_cat["income"]),
        trend=[MonthTotal(month=k, income=round(v["income"], 2), expense=round(v["expense"], 2)) for k, v in trend.items()],
    )
