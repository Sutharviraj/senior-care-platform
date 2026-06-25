from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date
from ..database import get_db
from ..models.donation import Donor, Donation, DonationReceipt
from ..models.user import User
from ..schemas import DonorCreate, DonationCreate
from ..auth import get_current_user, require_role

router = APIRouter(prefix="/api/donations", tags=["Donation Management"])


@router.get("/donors")
def list_donors(search: Optional[str] = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    query = db.query(Donor)
    if search:
        query = query.filter(Donor.name.ilike(f"%{search}%"))
    return {"donors": query.order_by(Donor.name).all()}


@router.post("/donors")
def create_donor(data: DonorCreate, db: Session = Depends(get_db), current_user: User = Depends(require_role("system_admin", "ngo_admin"))):
    donor = Donor(**data.model_dump())
    db.add(donor)
    db.commit()
    db.refresh(donor)
    return donor


@router.get("")
def list_donations(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Donation)
    if date_from:
        query = query.filter(Donation.donation_date >= date_from)
    if date_to:
        query = query.filter(Donation.donation_date <= date_to)
    donations = query.order_by(Donation.donation_date.desc()).all()
    result = []
    for d in donations:
        donor = db.query(Donor).filter(Donor.id == d.donor_id).first()
        result.append({
            "id": d.id,
            "donor_name": donor.name if donor else "Unknown",
            "amount": d.amount,
            "donation_date": str(d.donation_date),
            "payment_mode": d.payment_mode,
            "purpose": d.purpose,
            "receipt_number": d.receipt_number,
        })
    return {"donations": result}


@router.post("")
def create_donation(data: DonationCreate, db: Session = Depends(get_db), current_user: User = Depends(require_role("system_admin", "ngo_admin"))):
    last_receipt = db.query(Donation).order_by(Donation.id.desc()).first()
    next_num = (last_receipt.id + 1) if last_receipt else 1
    donation = Donation(
        **data.model_dump(),
        receipt_number=f"RCPT-{next_num:06d}",
        created_by=current_user.id,
    )
    db.add(donation)
    db.commit()
    db.refresh(donation)
    return donation


@router.post("/{donation_id}/receipt")
def generate_receipt(donation_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation not found")
    receipt = DonationReceipt(
        donation_id=donation_id,
        receipt_number=donation.receipt_number,
        receipt_date=date.today(),
        generated_by=current_user.id,
    )
    db.add(receipt)
    donation.receipt_generated = True
    db.commit()
    return {"message": "Receipt generated", "receipt_number": receipt.receipt_number}


@router.get("/summary")
def get_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from sqlalchemy import func, extract
    total = db.query(func.sum(Donation.amount)).scalar() or 0
    this_month = db.query(func.sum(Donation.amount)).filter(
        extract("month", Donation.donation_date) == date.today().month,
        extract("year", Donation.donation_date) == date.today().year,
    ).scalar() or 0
    return {"total": float(total), "this_month": float(this_month)}
