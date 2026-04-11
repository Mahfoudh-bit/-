import openpyxl

def validate_excel(filename):
    try:
        wb = openpyxl.load_workbook(filename)
        expected_sheets = ['دليل الحسابات', 'القيود اليومية', 'ميزان المراجعة', 'قائمة الدخل', 'الميزانية العمومية']

        print(f"Checking sheets in {filename}...")
        for sheet in expected_sheets:
            if sheet in wb.sheetnames:
                print(f"  [OK] Sheet '{sheet}' found.")
            else:
                print(f"  [ERROR] Sheet '{sheet}' NOT found.")
                return False

        # Check some headers in 'دليل الحسابات'
        ws = wb['دليل الحسابات']
        headers = [ws.cell(row=3, column=col).value for col in range(1, 4)]
        expected_headers = ['رقم الحساب', 'اسم الحساب', 'نوع الحساب']

        print("Checking headers in 'دليل الحسابات'...")
        if headers == expected_headers:
            print(f"  [OK] Headers match: {headers}")
        else:
            print(f"  [ERROR] Headers mismatch. Found: {headers}, Expected: {expected_headers}")
            return False

        return True
    except Exception as e:
        print(f"Validation failed with error: {e}")
        return False

if __name__ == "__main__":
    if validate_excel('accounting_program.xlsx'):
        print("\nExcel validation PASSED.")
    else:
        print("\nExcel validation FAILED.")
        exit(1)
