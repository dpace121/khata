from datetime import date as Date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

TransactionType = Literal["income", "expense"]


# ---------- Auth ----------
class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: EmailStr


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ---------- Transactions ----------
class TransactionBase(BaseModel):
    type: TransactionType
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    category: str = Field(min_length=1, max_length=50)
    note: str | None = Field(default=None, max_length=200)
    date: Date

    @field_validator("category")
    @classmethod
    def strip_category(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Category can't be blank")
        return v


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    type: TransactionType | None = None
    amount: Decimal | None = Field(default=None, gt=0, max_digits=12, decimal_places=2)
    category: str | None = Field(default=None, min_length=1, max_length=50)
    note: str | None = Field(default=None, max_length=200)
    date: Date | None = None


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    type: TransactionType
    amount: float
    category: str
    note: str | None
    date: Date


# ---------- Summary ----------
class CategoryTotal(BaseModel):
    category: str
    total: float


class MonthTotal(BaseModel):
    month: str  # YYYY-MM
    income: float
    expense: float


class Summary(BaseModel):
    month: str
    income: float
    expense: float
    balance: float
    expense_by_category: list[CategoryTotal]
    income_by_category: list[CategoryTotal]
    trend: list[MonthTotal]
