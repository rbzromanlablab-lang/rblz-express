"""Intermediate Elements of Python - Part 3
Topics: Exceptions and File Input/Output

Replace "LastName_FirstName" in the folder name with your own name
before submitting.
"""

import csv
import json
from pathlib import Path


# Store every generated file in the same folder as this Python program.
FOLDER_PATH = Path(__file__).parent
TEXT_FILE = FOLDER_PATH / "student_notes.txt"
CSV_FILE = FOLDER_PATH / "students.csv"
JSON_FILE = FOLDER_PATH / "student_profile.json"


def show_title(title):
    """Print a readable heading for each activity."""
    print(f"\n{'=' * 60}\n{title}\n{'=' * 60}")


def demonstrate_try_except():
    """Demonstrate handling an error with try and except."""
    show_title("1. Exception Handling: try and except")

    try:
        result = 10 / 0
        print("Result:", result)
    except ZeroDivisionError:
        print("Error handled: A number cannot be divided by zero.")


def demonstrate_else_finally():
    """Demonstrate else when no error happens and finally every time."""
    show_title("2. Using else and finally")

    try:
        number = int("25")
    except ValueError:
        print("The value is not a valid whole number.")
    else:
        print(f"Conversion successful. The number is {number}.")
    finally:
        print("Finally block: This message always appears.")


def demonstrate_raise():
    """Demonstrate creating an exception with raise."""
    show_title("3. Raising an Exception")
    age = 15

    try:
        if age < 18:
            raise ValueError("Age must be 18 or older for this example.")
        print("Age accepted.")
    except ValueError as error:
        print(f"Raised and handled error: {error}")


def demonstrate_text_files():
    """Write, append, and read a plain text file."""
    show_title("4 and 5. Reading, Writing, and Appending a Text File")

    # Write mode creates the file or replaces its previous content.
    with TEXT_FILE.open("w", encoding="utf-8") as text_file:
        text_file.write("Python Part 3 - File Input and Output\n")
        text_file.write("This line was written using write mode.\n")

    # Append mode adds content without deleting existing content.
    with TEXT_FILE.open("a", encoding="utf-8") as text_file:
        text_file.write("This line was added using append mode.\n")

    # Read the saved text file.
    print(f"Contents of {TEXT_FILE.name}:")
    with TEXT_FILE.open("r", encoding="utf-8") as text_file:
        print(text_file.read(), end="")


def demonstrate_file_not_found():
    """Demonstrate handling FileNotFoundError safely."""
    show_title("6. Handling FileNotFoundError")
    missing_file = FOLDER_PATH / "file_that_does_not_exist.txt"

    try:
        with missing_file.open("r", encoding="utf-8") as text_file:
            print(text_file.read())
    except FileNotFoundError:
        print(f"Handled error: {missing_file.name} was not found.")


def demonstrate_csv_file():
    """Create a CSV file, then read its rows."""
    show_title("7. Creating and Reading a CSV File")
    student_rows = [
        ["Name", "Course", "Year Level"],
        ["Alex Cruz", "BSIT", 2],
        ["Jamie Santos", "BSCS", 3],
        ["Taylor Reyes", "BSIT", 1],
    ]

    # newline="" avoids extra blank lines in CSV files on Windows.
    with CSV_FILE.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.writer(csv_file)
        writer.writerows(student_rows)

    print(f"Contents of {CSV_FILE.name}:")
    with CSV_FILE.open("r", newline="", encoding="utf-8") as csv_file:
        reader = csv.reader(csv_file)
        for row in reader:
            print(" | ".join(row))


def demonstrate_json_file():
    """Create a JSON file, then read and display its data."""
    show_title("8. Creating and Reading a JSON File")
    student_profile = {
        "name": "Alex Cruz",
        "course": "BSIT",
        "year_level": 2,
        "subjects": ["Python", "Database Systems", "Web Development"],
    }

    with JSON_FILE.open("w", encoding="utf-8") as json_file:
        json.dump(student_profile, json_file, indent=4)

    with JSON_FILE.open("r", encoding="utf-8") as json_file:
        saved_profile = json.load(json_file)

    print(f"Contents of {JSON_FILE.name}:")
    print(f"Name: {saved_profile['name']}")
    print(f"Course: {saved_profile['course']}")
    print(f"Year Level: {saved_profile['year_level']}")
    print("Subjects:", ", ".join(saved_profile["subjects"]))


def main():
    """Run every Part 3 activity."""
    print("PYTHON PART 3: EXCEPTIONS AND FILE INPUT/OUTPUT")
    demonstrate_try_except()
    demonstrate_else_finally()
    demonstrate_raise()
    demonstrate_text_files()
    demonstrate_file_not_found()
    demonstrate_csv_file()
    demonstrate_json_file()
    print("\nAll activities ran successfully.")


if __name__ == "__main__":
    main()
