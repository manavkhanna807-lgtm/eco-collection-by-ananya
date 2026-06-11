class WasteCollection:
    def __init__(self, collection_id, resident_id, waste_type, quantity, collection_date):
        self.collection_id = collection_id
        self.resident_id = resident_id
        self.waste_type = waste_type
        self.quantity = quantity
        self.collection_date = collection_date
        self.status = "completed"

    def record_collection(self):
        self.status = "completed"
        return self

    @staticmethod
    def calculate_total_waste(collections):
        return sum(c.quantity for c in collections if c.status == "completed")

    def __str__(self):
        return f"Collection({self.collection_id}, {self.waste_type}, {self.quantity}kg)"
