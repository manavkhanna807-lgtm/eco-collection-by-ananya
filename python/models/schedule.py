class CollectionSchedule:
    def __init__(self, schedule_id, collection_date, area, assigned_vehicle, assigned_worker="", time="08:00"):
        self.schedule_id = schedule_id
        self.collection_date = collection_date
        self.area = area
        self.assigned_vehicle = assigned_vehicle
        self.assigned_worker = assigned_worker
        self.time = time
        self.status = "scheduled"

    def create_schedule(self):
        self.status = "scheduled"
        return self

    def update_schedule(self, **kwargs):
        for key, val in kwargs.items():
            if hasattr(self, key):
                setattr(self, key, val)

    def __str__(self):
        return f"Schedule({self.schedule_id}, {self.area}, {self.collection_date})"
