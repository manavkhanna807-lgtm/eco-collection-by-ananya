from .person import Person


class Resident(Person):
    """Resident — inherits from Person."""

    def __init__(self, person_id, name, contact_number, address, resident_id, house_number, resident_type="household", area="Zone A"):
        super().__init__(person_id, name, contact_number, address)
        self.resident_id = resident_id
        self.house_number = house_number
        self.resident_type = resident_type
        self.area = area
        self.waste_history = []

    def display_details(self):
        return (
            f"Resident ID: {self.resident_id}\n"
            f"Name: {self._name}\n"
            f"Type: {self.resident_type}\n"
            f"House: {self.house_number}\n"
            f"Contact: {self._contact_number}\n"
            f"Address: {self._address}\n"
            f"Area: {self.area}\n"
            f"Collections: {len(self.waste_history)}"
        )

    def view_collection_history(self):
        if not self.waste_history:
            return "No collection history."
        lines = [f"  {h['collection_id']} | {h['date']} | {h['waste_type']} | {h['quantity']} kg"
                 for h in self.waste_history]
        return "Collection History:\n" + "\n".join(lines)

    def pay_bill(self, bill):
        bill.make_payment()
