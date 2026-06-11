from abc import ABC, abstractmethod


class Person(ABC):
    """Abstract base class for Person."""

    def __init__(self, person_id, name, contact_number, address):
        self._person_id = person_id
        self._name = name
        self._contact_number = contact_number
        self._address = address

    @property
    def person_id(self):
        return self._person_id

    @property
    def name(self):
        return self._name

    @property
    def contact_number(self):
        return self._contact_number

    @property
    def address(self):
        return self._address

    @abstractmethod
    def display_details(self):
        pass

    def update_details(self, name=None, contact_number=None, address=None):
        if name:
            self._name = name
        if contact_number:
            self._contact_number = contact_number
        if address:
            self._address = address

    def __str__(self):
        return f"{self.__class__.__name__}({self._person_id}, {self._name})"

    def __repr__(self):
        return self.__str__()
