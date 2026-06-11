"""Waste Collection Management System — Menu-Driven Interface"""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from system import WasteManagementSystem
from models.report import Report


def clear():
    os.system("cls" if os.name == "nt" else "clear")


def pause():
    input("\nPress Enter to continue...")


def print_header(title):
    print("\n" + "=" * 50)
    print(f"  {title}")
    print("=" * 50)


def resident_menu(system):
    while True:
        print_header("RESIDENT MANAGEMENT")
        print("1. Register Resident\n2. Update Resident\n3. Search Residents (Recursive)")
        print("4. View Collection History\n5. List All Residents\n0. Back")
        choice = input("\nChoice: ").strip()
        try:
            if choice == "1":
                name = input("Name: ").strip()
                contact = input("Contact (10 digits): ").strip()
                address = input("Address: ").strip()
                house = input("House Number: ").strip()
                rtype = input("Type (household/commercial) [household]: ").strip() or "household"
                area = input("Area (Zone A/B/C) [Zone A]: ").strip() or "Zone A"
                r = system.register_resident(name, contact, address, house, rtype, area)
                print(f"\n✓ Registered: {r.resident_id}")
            elif choice == "2":
                rid = input("Resident ID: ").strip()
                r = system.find_resident(rid)
                name = input(f"New name [{r.name}]: ").strip()
                contact = input(f"New contact [{r.contact_number}]: ").strip()
                address = input(f"New address [{r.address}]: ").strip()
                r.update_details(name or None, contact or None, address or None)
                print("✓ Updated.")
            elif choice == "3":
                query = input("Search query: ").strip()
                results = system.search_resident_recursive(query)
                if results:
                    for r in results:
                        print(f"\n{r.display_details()}")
                else:
                    print("No results found.")
            elif choice == "4":
                rid = input("Resident ID: ").strip()
                r = system.find_resident(rid)
                print(r.view_collection_history())
            elif choice == "5":
                for r in system.sort_residents_by_area():
                    print(f"  {r.resident_id} | {r.name} | {r.area} | {r.resident_type}")
            elif choice == "0":
                break
            else:
                print("Incorrect User Input")
        except ValueError as e:
            print(f"Error: {e}")
        except Exception as e:
            print(f"Error: {e}")
        pause()


def worker_menu(system):
    while True:
        print_header("WORKER MANAGEMENT")
        print("1. Register Worker\n2. Assign Area\n3. Mark Attendance\n4. View Performance\n0. Back")
        choice = input("\nChoice: ").strip()
        try:
            if choice == "1":
                name = input("Name: ").strip()
                contact = input("Contact: ").strip()
                address = input("Address: ").strip()
                area = input("Assigned Area: ").strip()
                w = system.register_worker(name, contact, address, area)
                print(f"\n✓ Registered: {w.worker_id}")
            elif choice == "2":
                wid = input("Worker ID: ").strip()
                area = input("New Area: ").strip()
                system.assign_worker(wid, area)
                print("✓ Area assigned.")
            elif choice == "3":
                wid = input("Worker ID: ").strip()
                w = system._find_worker(wid)
                date = input("Date (YYYY-MM-DD): ").strip()
                status = input("Status (present/absent): ").strip()
                w.mark_attendance(date, status)
                print(f"✓ Attendance marked. Performance: {w.performance_score}%")
            elif choice == "4":
                for w in sorted(system.workers, key=lambda x: x.performance_score, reverse=True):
                    print(f"  {w.worker_id} | {w.name} | {w.assigned_area} | {w.performance_score}%")
            elif choice == "0":
                break
        except ValueError as e:
            print(f"Error: {e}")
        pause()


def vehicle_menu(system):
    while True:
        print_header("VEHICLE MANAGEMENT")
        print("1. Register Vehicle\n2. Assign Route\n3. Update Fuel\n4. List (sorted by fuel)\n0. Back")
        choice = input("\nChoice: ").strip()
        try:
            if choice == "1":
                num = input("Vehicle Number: ").strip()
                driver = input("Driver Name: ").strip()
                vtype = input("Type [Compactor Truck]: ").strip() or "Compactor Truck"
                fuel = int(input("Fuel Level [100]: ").strip() or "100")
                v = system.register_vehicle(num, driver, vtype, fuel)
                print(f"\n✓ Registered: {v.vehicle_id}")
            elif choice == "2":
                vid = input("Vehicle ID: ").strip()
                route = input("Route ID: ").strip()
                v = system.find_vehicle(vid)
                v.assign_route(route)
                print("✓ Route assigned.")
            elif choice == "3":
                vid = input("Vehicle ID: ").strip()
                v = system.find_vehicle(vid)
                v.fuel_level = int(input(f"Fuel Level [{v.fuel_level}]: ").strip())
                print("✓ Fuel updated.")
            elif choice == "4":
                for v in system.sort_vehicles_by_fuel():
                    print(v.display_vehicle())
                    print("-" * 30)
            elif choice == "0":
                break
        except ValueError as e:
            print(f"Error: {e}")
        pause()


def schedule_menu(system):
    while True:
        print_header("WASTE COLLECTION SCHEDULING")
        print("1. Create Schedule\n2. Record Collection\n3. View Schedules\n4. Pending Collections\n0. Back")
        choice = input("\nChoice: ").strip()
        try:
            if choice == "1":
                date = input("Date (YYYY-MM-DD): ").strip()
                area = input("Area: ").strip()
                vid = input("Vehicle ID: ").strip()
                wid = input("Worker ID (optional): ").strip()
                s = system.schedule_collection(date, area, vid, wid)
                print(f"\n✓ Schedule created: {s.schedule_id}")
            elif choice == "2":
                rid = input("Resident ID: ").strip()
                wtype = input("Waste Type: ").strip()
                qty = float(input("Quantity (kg): ").strip())
                c = system.record_collection(rid, wtype, qty)
                print(f"\n✓ Collection recorded: {c.collection_id}")
            elif choice == "3":
                for s in system.schedules:
                    print(f"  {s.schedule_id} | {s.area} | {s.collection_date} | {s.status}")
            elif choice == "4":
                pending = system.pending_collections
                print(f"Pending: {len(pending)}" if pending else "No pending collections.")
                for c in pending:
                    print(f"  {c.collection_id} | {c.resident_id} | {c.waste_type}")
            elif choice == "0":
                break
        except ValueError as e:
            print(f"Error: {e}")
        pause()


def tracking_menu(system):
    print_header("WASTE COLLECTION TRACKING")
    cid = input("Collection ID or Schedule ID: ").strip().upper()
    found = False
    for c in system.collections:
        if c.collection_id == cid:
            print(f"\nCollection: {c.collection_id}\nResident: {c.resident_id}\nType: {c.waste_type}")
            print(f"Quantity: {c.quantity} kg\nDate: {c.collection_date}\nStatus: {c.status}")
            found = True
            break
    for s in system.schedules:
        if s.schedule_id == cid:
            print(f"\nSchedule: {s.schedule_id}\nArea: {s.area}\nDate: {s.collection_date}")
            print(f"Vehicle: {s.assigned_vehicle}\nStatus: {s.status}")
            found = True
            break
    if not found:
        print("Not found.")
    pause()


def billing_menu(system):
    while True:
        print_header("BILLING & PAYMENT MANAGEMENT")
        print("1. Generate Bill\n2. Make Payment\n3. View Bills (sorted by amount)\n4. Calculate Fine\n0. Back")
        choice = input("\nChoice: ").strip()
        try:
            if choice == "1":
                rid = input("Resident ID: ").strip()
                due = input("Due Date (YYYY-MM-DD): ").strip()
                bill = system.generate_bill(rid, due)
                print(f"\n✓ Bill generated: {bill.bill_id} — ₹{bill.amount}")
            elif choice == "2":
                bid = input("Bill ID: ").strip()
                bill = next(b for b in system.bills if b.bill_id == bid)
                fine = bill.calculate_fine()
                total = bill.amount + fine
                print(f"Total due: ₹{total} (fine: ₹{fine})")
                amount = float(input("Payment amount: ").strip())
                bill.make_payment(amount)
                print("✓ Payment successful.")
            elif choice == "3":
                for b in system.sort_bills_by_amount():
                    print(f"  {b.bill_id} | {b.resident_id} | ₹{b.amount} | {b.payment_status}")
            elif choice == "4":
                bid = input("Bill ID: ").strip()
                bill = next(b for b in system.bills if b.bill_id == bid)
                fine = bill.calculate_fine()
                print(f"Fine: ₹{fine}")
            elif choice == "0":
                break
        except (ValueError, StopIteration) as e:
            print(f"Error: {e}")
        pause()


def report_menu(system):
    print_header("REPORT GENERATION")
    print("1. Daily Collection\n2. Monthly Collection\n3. Worker Performance")
    print("4. Vehicle Utilization\n5. Revenue Report\n6. City Statistics")
    choice = input("\nChoice: ").strip()
    types = {"1": "daily", "2": "monthly", "3": "worker", "4": "vehicle", "5": "revenue"}
    try:
        if choice == "6":
            stats = WasteManagementSystem.city_statistics(system)
            for k, v in stats.items():
                print(f"  {k}: {v}")
        elif choice in types:
            report = system.generate_report(types[choice])
            print(f"\n{report.report_type.upper()} REPORT ({report.report_id})")
            for record in Report.report_generator(report.data):
                print(f"  {record}")
            export = input("\nExport to CSV? (y/n): ").strip().lower()
            if export == "y":
                path = os.path.join(system.DATA_DIR, f"{types[choice]}_report.csv")
                report.export_report(path)
                print(f"✓ Exported to {path}")
        else:
            print("Incorrect User Input")
    except Exception as e:
        print(f"Error: {e}")
    pause()


def main():
    system = WasteManagementSystem()

    # Sample data
    if not system.residents:
        system.register_resident("John Smith", "9876543210", "42 Green Valley Rd", "H-42", "household", "Zone A")
        system.register_resident("GreenMart Store", "9876543212", "100 Market Square", "C-100", "commercial", "Zone B")
        system.register_worker("James Wilson", "9123456780", "Staff Quarters A", "Zone A")
        system.register_vehicle("MH-12-AB-1234", "James Wilson", "Compactor Truck", 72)

    while True:
        clear()
        print("\n" + "═" * 50)
        print("   WASTE COLLECTION MANAGEMENT SYSTEM")
        print("   Python-Based OOP Application")
        print("═" * 50)
        print("\n1.  Resident Management")
        print("2.  Worker Management")
        print("3.  Vehicle Management")
        print("4.  Waste Collection Scheduling")
        print("5.  Waste Collection Tracking")
        print("6.  Billing & Payment Management")
        print("7.  Report Generation")
        print("8.  Save Data")
        print("9.  Load Data")
        print("10. Exit")

        choice = input("\nEnter choice (1-10): ").strip()

        if choice == "1":
            resident_menu(system)
        elif choice == "2":
            worker_menu(system)
        elif choice == "3":
            vehicle_menu(system)
        elif choice == "4":
            schedule_menu(system)
        elif choice == "5":
            tracking_menu(system)
        elif choice == "6":
            billing_menu(system)
        elif choice == "7":
            report_menu(system)
        elif choice == "8":
            try:
                system.save_data()
            except Exception as e:
                print(f"Error: {e}")
            pause()
        elif choice == "9":
            try:
                system.load_data()
            except FileNotFoundError as e:
                print(f"Error: {e}")
            except Exception as e:
                print(f"Error: {e}")
            pause()
        elif choice == "10":
            print("\nThank you for using Waste Collection Management System!")
            break
        else:
            print("Incorrect User Input")
            pause()


if __name__ == "__main__":
    main()
