from .person import Person


class Worker(Person):
    """Worker — inherits from Person."""

    def __init__(self, person_id, name, contact_number, address, worker_id, assigned_area):
        super().__init__(person_id, name, contact_number, address)
        self.worker_id = worker_id
        self.assigned_area = assigned_area
        self.attendance = []
        self.performance_score = 85

    def display_details(self):
        return (
            f"Worker ID: {self.worker_id}\n"
            f"Name: {self._name}\n"
            f"Area: {self.assigned_area}\n"
            f"Contact: {self._contact_number}\n"
            f"Performance: {self.performance_score}%\n"
            f"Attendance records: {len(self.attendance)}"
        )

    def mark_attendance(self, date, status):
        for entry in self.attendance:
            if entry["date"] == date:
                entry["status"] = status
                self._update_performance()
                return
        self.attendance.append({"date": date, "status": status})
        self._update_performance()

    def _update_performance(self):
        if not self.attendance:
            return
        present = sum(1 for a in self.attendance if a["status"] == "present")
        rate = present / len(self.attendance)
        self.performance_score = round(70 + rate * 30)

    def view_assigned_area(self):
        return f"Worker {self._name} is assigned to {self.assigned_area}"
