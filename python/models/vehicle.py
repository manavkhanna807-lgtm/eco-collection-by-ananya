class Vehicle:
    def __init__(self, vehicle_id, vehicle_number, driver_name, fuel_level=100, status="available", vehicle_type="Compactor Truck"):
        self.vehicle_id = vehicle_id
        self.vehicle_number = vehicle_number
        self.driver_name = driver_name
        self.fuel_level = fuel_level
        self.status = status
        self.vehicle_type = vehicle_type
        self.assigned_route = ""

    def assign_route(self, route_id):
        self.assigned_route = route_id
        self.status = "on-route"

    def update_status(self, status):
        self.status = status

    def display_vehicle(self):
        return (
            f"Vehicle: {self.vehicle_id} ({self.vehicle_number})\n"
            f"Type: {self.vehicle_type} | Driver: {self.driver_name}\n"
            f"Fuel: {self.fuel_level}% | Status: {self.status}\n"
            f"Route: {self.assigned_route or 'Unassigned'}"
        )

    def __str__(self):
        return f"Vehicle({self.vehicle_id}, {self.vehicle_number})"

    def __repr__(self):
        return self.__str__()
