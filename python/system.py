import json
import os
from datetime import datetime

from models.resident import Resident
from models.worker import Worker
from models.vehicle import Vehicle
from models.waste_category import WasteCategory
from models.schedule import CollectionSchedule
from models.collection import WasteCollection
from models.bill import Bill
from models.report import Report


class WasteManagementSystem:
    """Main system class — composition of all entities."""

    DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
    DATA_FILE = os.path.join(DATA_DIR, "system_data.json")

    # Tuple — fixed route coordinates
    ROUTE_COORDINATES = (
        ("Zone A", 18.5204, 73.8567),
        ("Zone B", 18.5100, 73.8500),
        ("Zone C", 18.5000, 73.8400),
    )

    def __init__(self):
        self.residents = []
        self.workers = []
        self.vehicles = []
        self.schedules = []
        self.collections = []
        self.bills = []
        self.categories = []
        self.reports = []
        self._counters = {"person": 1, "resident": 1, "worker": 1, "vehicle": 1,
                          "schedule": 1, "collection": 1, "bill": 1, "report": 1, "category": 1}
        self._init_default_categories()

    def _init_default_categories(self):
        defaults = [
            ("Dry Waste", "Recycling & Landfill"),
            ("Wet Waste", "Composting"),
            ("Plastic Waste", "Recycling"),
            ("E-Waste", "Specialized Processing"),
            ("Biomedical Waste", "Incineration"),
        ]
        for name, method in defaults:
            cid = f"WC-{self._counters['category']:03d}"
            self._counters["category"] += 1
            self.categories.append(WasteCategory(cid, name, method))

    def _next_id(self, key, prefix):
        n = self._counters[key]
        self._counters[key] += 1
        return f"{prefix}-{n:03d}"

    # --- Resident Management ---
    def register_resident(self, name, contact, address, house_number, resident_type="household", area="Zone A"):
        pid = self._next_id("person", "P")
        rid = self._next_id("resident", "RES")
        resident = Resident(pid, name, contact, address, rid, house_number, resident_type, area)
        self.residents.append(resident)
        return resident

    def search_resident_recursive(self, query, index=0):
        """Recursive function — search resident records."""
        if index >= len(self.residents):
            return []
        r = self.residents[index]
        q = query.lower()
        match = q in r.name.lower() or q in r.resident_id.lower() or q in r.address.lower()
        rest = self.search_resident_recursive(query, index + 1)
        return ([r] + rest) if match else rest

    def find_resident(self, resident_id):
        for r in self.residents:
            if r.resident_id == resident_id:
                return r
        raise ValueError("Invalid Resident ID")

    # --- Worker Management ---
    def register_worker(self, name, contact, address, assigned_area):
        pid = self._next_id("person", "P")
        wid = self._next_id("worker", "WRK")
        worker = Worker(pid, name, contact, address, wid, assigned_area)
        self.workers.append(worker)
        return worker

    def assign_worker(self, worker_id, area):
        worker = self._find_worker(worker_id)
        worker.assigned_area = area

    def _find_worker(self, worker_id):
        for w in self.workers:
            if w.worker_id == worker_id:
                return w
        raise ValueError("Invalid Worker ID")

    # --- Vehicle Management ---
    def register_vehicle(self, vehicle_number, driver_name, vehicle_type="Compactor Truck", fuel=100):
        for v in self.vehicles:
            if v.vehicle_number == vehicle_number:
                raise ValueError("Invalid Vehicle Number — already exists")
        vid = self._next_id("vehicle", "VEH")
        vehicle = Vehicle(vid, vehicle_number, driver_name, fuel, "available", vehicle_type)
        self.vehicles.append(vehicle)
        return vehicle

    def find_vehicle(self, vehicle_id):
        for v in self.vehicles:
            if v.vehicle_id == vehicle_id or v.vehicle_number == vehicle_id:
                return v
        raise ValueError("Invalid Vehicle Number")

    # --- Scheduling & Collection ---
    def schedule_collection(self, collection_date, area, vehicle_id, worker_id="", time="08:00"):
        for s in self.schedules:
            if s.collection_date == collection_date and s.area == area and s.status != "completed":
                raise ValueError("Collection Schedule Conflict")
        vehicle = self.find_vehicle(vehicle_id)
        sid = self._next_id("schedule", "SCH")
        schedule = CollectionSchedule(sid, collection_date, area, vehicle.vehicle_id, worker_id, time)
        schedule.create_schedule()
        self.schedules.append(schedule)
        return schedule

    def record_collection(self, resident_id, waste_type, quantity):
        resident = self.find_resident(resident_id)
        cid = self._next_id("collection", "COL")
        today = datetime.now().strftime("%Y-%m-%d")
        collection = WasteCollection(cid, resident_id, waste_type, quantity, today)
        collection.record_collection()
        self.collections.append(collection)
        resident.waste_history.append({
            "collection_id": cid, "date": today,
            "waste_type": waste_type, "quantity": quantity,
        })
        return collection

    # --- Billing ---
    def generate_bill(self, resident_id, due_date):
        resident = self.find_resident(resident_id)
        bid = self._next_id("bill", "BILL")
        amount = Bill.calculate_charge(resident.resident_type)
        bill = Bill(bid, resident_id, amount, due_date)
        bill.generate_bill()
        self.bills.append(bill)
        return bill

    # --- Reports ---
    def generate_report(self, report_type):
        rid = self._next_id("report", "RPT")
        report = Report(rid, report_type)
        if report_type == "daily":
            today = datetime.now().strftime("%Y-%m-%d")
            data = [{"id": c.collection_id, "resident": c.resident_id, "type": c.waste_type,
                     "qty": c.quantity, "status": c.status}
                    for c in self.collections if c.collection_date == today]
        elif report_type == "monthly":
            data = [{"id": c.collection_id, "resident": c.resident_id, "type": c.waste_type,
                     "qty": c.quantity, "date": c.collection_date}
                    for c in self.collections]
        elif report_type == "worker":
            data = [{"id": w.worker_id, "name": w.name, "area": w.assigned_area,
                     "performance": w.performance_score}
                    for w in self.workers]
        elif report_type == "vehicle":
            data = [{"id": v.vehicle_id, "number": v.vehicle_number, "fuel": v.fuel_level,
                     "status": v.status, "route": v.assigned_route}
                    for v in self.vehicles]
        elif report_type == "revenue":
            data = [{"id": b.bill_id, "resident": b.resident_id, "amount": b.amount,
                     "fine": b.fine, "status": b.payment_status}
                    for b in self.bills]
        else:
            data = []
        report.generate_report(data)
        self.reports.append(report)
        return report

    @classmethod
    def city_statistics(cls, system):
        """Class method — generate city-wide waste statistics."""
        total_waste = WasteCollection.calculate_total_waste(system.collections)
        revenue = sum(b.amount + b.fine for b in system.bills if b.payment_status == "paid")
        return {
            "residents": len(system.residents),
            "workers": len(system.workers),
            "vehicles": len(system.vehicles),
            "total_waste_kg": total_waste,
            "revenue": revenue,
            "pending_bills": sum(1 for b in system.bills if b.payment_status != "paid"),
        }

    # --- List comprehension — pending collections ---
    @property
    def pending_collections(self):
        return [c for c in self.collections if c.status == "scheduled"]

    # --- Lambda sorting ---
    def sort_residents_by_area(self):
        return sorted(self.residents, key=lambda r: r.area)

    def sort_bills_by_amount(self):
        return sorted(self.bills, key=lambda b: b.amount, reverse=True)

    def sort_vehicles_by_fuel(self):
        return sorted(self.vehicles, key=lambda v: v.fuel_level)

    # --- Set — unique waste category names ---
    @property
    def unique_categories(self):
        return {c.category_name for c in self.categories}

    # --- File Handling ---
    def save_data(self):
        os.makedirs(self.DATA_DIR, exist_ok=True)
        data = {
            "residents": [{"person_id": r.person_id, "resident_id": r.resident_id, "name": r.name,
                           "contact_number": r.contact_number, "address": r.address,
                           "house_number": r.house_number, "resident_type": r.resident_type,
                           "area": r.area, "waste_history": r.waste_history} for r in self.residents],
            "workers": [{"person_id": w.person_id, "worker_id": w.worker_id, "name": w.name,
                         "contact_number": w.contact_number, "address": w.address,
                         "assigned_area": w.assigned_area, "attendance": w.attendance,
                         "performance_score": w.performance_score} for w in self.workers],
            "vehicles": [{"vehicle_id": v.vehicle_id, "vehicle_number": v.vehicle_number,
                          "driver_name": v.driver_name, "fuel_level": v.fuel_level,
                          "status": v.status, "vehicle_type": v.vehicle_type,
                          "assigned_route": v.assigned_route} for v in self.vehicles],
            "schedules": [{"schedule_id": s.schedule_id, "collection_date": s.collection_date,
                           "area": s.area, "assigned_vehicle": s.assigned_vehicle,
                           "assigned_worker": s.assigned_worker, "time": s.time,
                           "status": s.status} for s in self.schedules],
            "collections": [{"collection_id": c.collection_id, "resident_id": c.resident_id,
                             "waste_type": c.waste_type, "quantity": c.quantity,
                             "collection_date": c.collection_date, "status": c.status}
                            for c in self.collections],
            "bills": [{"bill_id": b.bill_id, "resident_id": b.resident_id, "amount": b.amount,
                       "due_date": b.due_date, "payment_status": b.payment_status,
                       "fine": b.fine, "generated_date": b.generated_date,
                       "paid_date": b.paid_date} for b in self.bills],
            "counters": self._counters,
        }
        with open(self.DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        print(f"Data saved to {self.DATA_FILE}")

    def load_data(self):
        if not os.path.exists(self.DATA_FILE):
            raise FileNotFoundError("File Not Found — no saved data")
        with open(self.DATA_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
        self.residents, self.workers, self.vehicles = [], [], []
        self.schedules, self.collections, self.bills = [], [], []
        for r in data.get("residents", []):
            res = Resident(r["person_id"], r["name"], r["contact_number"], r["address"],
                           r["resident_id"], r["house_number"], r.get("resident_type", "household"),
                           r.get("area", "Zone A"))
            res.waste_history = r.get("waste_history", [])
            self.residents.append(res)
        for w in data.get("workers", []):
            worker = Worker(w["person_id"], w["name"], w["contact_number"], w["address"],
                            w["worker_id"], w["assigned_area"])
            worker.attendance = w.get("attendance", [])
            worker.performance_score = w.get("performance_score", 85)
            self.workers.append(worker)
        for v in data.get("vehicles", []):
            veh = Vehicle(v["vehicle_id"], v["vehicle_number"], v["driver_name"],
                          v["fuel_level"], v["status"], v.get("vehicle_type", "Compactor Truck"))
            veh.assigned_route = v.get("assigned_route", "")
            self.vehicles.append(veh)
        for s in data.get("schedules", []):
            sch = CollectionSchedule(s["schedule_id"], s["collection_date"], s["area"],
                                       s["assigned_vehicle"], s.get("assigned_worker", ""), s.get("time", "08:00"))
            sch.status = s.get("status", "scheduled")
            self.schedules.append(sch)
        for c in data.get("collections", []):
            col = WasteCollection(c["collection_id"], c["resident_id"], c["waste_type"],
                                  c["quantity"], c["collection_date"])
            col.status = c.get("status", "completed")
            self.collections.append(col)
        for b in data.get("bills", []):
            bill = Bill(b["bill_id"], b["resident_id"], b["amount"], b["due_date"])
            bill.payment_status = b.get("payment_status", "pending")
            bill.fine = b.get("fine", 0)
            bill.paid_date = b.get("paid_date")
            self.bills.append(bill)
        self._counters = data.get("counters", self._counters)
        print("Data loaded successfully.")
