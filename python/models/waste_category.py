class WasteCategory:
    def __init__(self, category_id, category_name, disposal_method, description=""):
        self.category_id = category_id
        self.category_name = category_name
        self.disposal_method = disposal_method
        self.description = description

    @classmethod
    def add_category(cls, categories, category_id, name, disposal_method, description=""):
        cat = cls(category_id, name, disposal_method, description)
        categories.append(cat)
        return cat

    def display_category(self):
        return f"{self.category_id}: {self.category_name} — {self.disposal_method}\n  {self.description}"

    def __str__(self):
        return self.category_name
