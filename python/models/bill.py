from datetime import datetime


def log_operation(func):
    """Decorator — logs bill generation, collection, and payment operations."""
    def wrapper(*args, **kwargs):
        print(f"[LOG] {func.__name__} called at {datetime.now().strftime('%H:%M:%S')}")
        return func(*args, **kwargs)
    wrapper.__name__ = func.__name__
    return wrapper


class Bill:
    HOUSEHOLD_RATE = 450
    COMMERCIAL_RATE = 1200

    def __init__(self, bill_id, resident_id, amount, due_date):
        self.bill_id = bill_id
        self.resident_id = resident_id
        self.amount = amount
        self.due_date = due_date
        self.payment_status = "pending"
        self.fine = 0
        self.generated_date = datetime.now().strftime("%Y-%m-%d")
        self.paid_date = None

    @staticmethod
    def calculate_charge(resident_type):
        """Static method — waste charge calculation."""
        return Bill.COMMERCIAL_RATE if resident_type == "commercial" else Bill.HOUSEHOLD_RATE

    @log_operation
    def generate_bill(self):
        self.payment_status = "pending"
        return self

    def calculate_fine(self):
        due = datetime.strptime(self.due_date, "%Y-%m-%d")
        today = datetime.now()
        if today <= due or self.payment_status == "paid":
            self.fine = 0
            return 0
        days_late = min((today - due).days, 30)
        self.fine = round(self.amount * 0.02 * days_late)
        return self.fine

    @log_operation
    def make_payment(self, amount=None):
        fine = self.calculate_fine()
        total = self.amount + fine
        if amount is not None and amount < total:
            raise ValueError("Invalid Payment Amount")
        self.payment_status = "paid"
        self.fine = fine
        self.paid_date = datetime.now().strftime("%Y-%m-%d")

    def __str__(self):
        return f"Bill({self.bill_id}, ₹{self.amount}, {self.payment_status})"
