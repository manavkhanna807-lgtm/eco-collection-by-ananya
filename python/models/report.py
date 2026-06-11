import csv
import os
from datetime import datetime


class Report:
    def __init__(self, report_id, report_type):
        self.report_id = report_id
        self.report_type = report_type
        self.generated_date = datetime.now().strftime("%Y-%m-%d")
        self.data = []

    def generate_report(self, data):
        self.data = data
        return self

    def export_report(self, filepath):
        if not self.data:
            raise ValueError("No report data to export")
        os.makedirs(os.path.dirname(filepath) or ".", exist_ok=True)
        with open(filepath, "w", newline="", encoding="utf-8") as f:
            if isinstance(self.data[0], dict):
                writer = csv.DictWriter(f, fieldnames=self.data[0].keys())
                writer.writeheader()
                writer.writerows(self.data)
            else:
                writer = csv.writer(f)
                writer.writerows(self.data)
        return filepath

    @staticmethod
    def report_generator(records):
        """Generator — yields report records one at a time."""
        for record in records:
            yield record

    def __str__(self):
        return f"Report({self.report_id}, {self.report_type})"
