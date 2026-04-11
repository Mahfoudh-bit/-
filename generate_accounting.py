import xlsxwriter

def create_accounting_program(filename):
    workbook = xlsxwriter.Workbook(filename)

    # Define formats
    header_format = workbook.add_format({
        'bold': True,
        'align': 'center',
        'valign': 'vcenter',
        'fg_color': '#D7E4BC',
        'border': 1
    })

    cell_format = workbook.add_format({
        'align': 'center',
        'valign': 'vcenter',
        'border': 1
    })

    num_format = workbook.add_format({
        'num_format': '#,##0.00',
        'align': 'center',
        'valign': 'vcenter',
        'border': 1
    })

    title_format = workbook.add_format({
        'bold': True,
        'size': 16,
        'align': 'center',
        'valign': 'vcenter',
        'fg_color': '#4F81BD',
        'font_color': 'white'
    })

    # --- 1. Dashboard (لوحة التحكم) ---
    sheet_dash = workbook.add_worksheet('لوحة التحكم')
    sheet_dash.right_to_left()
    sheet_dash.set_column('A:E', 25)

    sheet_dash.merge_range('A1:E1', 'نظام المحاسبة المتكامل - لوحة التحكم', title_format)

    sheet_dash.write('A3', 'إجمالي الإيرادات', header_format)
    sheet_dash.write_formula('B3', "='قائمة الدخل'!B4", num_format)

    sheet_dash.write('A4', 'إجمالي المصروفات', header_format)
    sheet_dash.write_formula('B4', "=SUM('قائمة الدخل'!B5:B7)", num_format)

    sheet_dash.write('A5', 'صافي الربح', header_format)
    sheet_dash.write_formula('B5', "='قائمة الدخل'!B9", num_format)

    sheet_dash.write('D3', 'إجمالي الأصول', header_format)
    sheet_dash.write_formula('E3', "='الميزانية العمومية'!B8", num_format)

    sheet_dash.write('D4', 'إجمالي الالتزامات', header_format)
    sheet_dash.write_formula('E4', "='الميزانية العمومية'!D4", num_format)

    # --- 2. Chart of Accounts (دليل الحسابات) ---
    sheet_accounts = workbook.add_worksheet('دليل الحسابات')
    sheet_accounts.right_to_left()
    sheet_accounts.set_column('A:C', 20)

    sheet_accounts.merge_range('A1:C1', 'دليل الحسابات', title_format)

    headers = ['رقم الحساب', 'اسم الحساب', 'نوع الحساب']
    for col, header in enumerate(headers):
        sheet_accounts.write(2, col, header, header_format)

    accounts = [
        ['101', 'الصندوق', 'أصول'],
        ['102', 'البنك', 'أصول'],
        ['103', 'المدينون', 'أصول'],
        ['104', 'المخزون', 'أصول'],
        ['201', 'الدائنون', 'التزامات'],
        ['301', 'رأس المال', 'حقوق ملكية'],
        ['401', 'المبيعات', 'إيرادات'],
        ['501', 'المشتريات', 'مصروفات'],
        ['502', 'الرواتب', 'مصروفات'],
        ['503', 'الإيجار', 'مصروفات'],
    ]

    for row, data in enumerate(accounts):
        for col, value in enumerate(data):
            sheet_accounts.write(row + 3, col, value, cell_format)

    # --- 3. Inventory (المخزن) ---
    sheet_inv = workbook.add_worksheet('المخزن')
    sheet_inv.right_to_left()
    sheet_inv.set_column('A:E', 20)
    sheet_inv.merge_range('A1:E1', 'إدارة المخزون', title_format)

    inv_headers = ['اسم المنتج', 'الكمية الواردة', 'الكمية المباعة', 'الرصيد الحالي', 'القيمة التقديرية']
    for col, header in enumerate(inv_headers):
        sheet_inv.write(2, col, header, header_format)

    # Sample items from the image context (Polo, Trousers, etc.)
    items = ['Navy Polo Shirt', 'White Trousers', 'Black Leather Belt', 'Stainless Steel Watch', 'White Sneakers']
    for row, item in enumerate(items):
        sheet_inv.write(row + 3, 0, item, cell_format)
        sheet_inv.write(row + 3, 1, 0, cell_format) # Qty In
        sheet_inv.write(row + 3, 2, 0, cell_format) # Qty Out
        sheet_inv.write_formula(row + 3, 3, f"=B{row+4}-C{row+4}", cell_format)
        sheet_inv.write(row + 3, 4, 0, num_format)

    # --- 4. General Journal (القيود اليومية) ---
    sheet_journal = workbook.add_worksheet('القيود اليومية')
    sheet_journal.right_to_left()
    sheet_journal.set_column('A:G', 15)
    sheet_journal.merge_range('A1:G1', 'دفتر القيود اليومية', title_format)

    headers = ['التاريخ', 'المرجع', 'البيان', 'رقم الحساب', 'اسم الحساب', 'مدين', 'دائن']
    for col, header in enumerate(headers):
        sheet_journal.write(2, col, header, header_format)

    for row in range(3, 203): # 200 rows
        sheet_journal.write(row, 0, '', cell_format)
        sheet_journal.write(row, 1, '', cell_format)
        sheet_journal.write(row, 2, '', cell_format)
        sheet_journal.write(row, 3, '', cell_format)
        sheet_journal.write(row, 4, '', cell_format)
        sheet_journal.write(row, 5, 0, num_format)
        sheet_journal.write(row, 6, 0, num_format)

    # --- 5. Trial Balance (ميزان المراجعة) ---
    sheet_tb = workbook.add_worksheet('ميزان المراجعة')
    sheet_tb.right_to_left()
    sheet_tb.set_column('A:E', 20)
    sheet_tb.merge_range('A1:E1', 'ميزان المراجعة', title_format)

    headers = ['رقم الحساب', 'اسم الحساب', 'إجمالي المدين', 'إجمالي الدائن', 'الرصيد']
    for col, header in enumerate(headers):
        sheet_tb.write(2, col, header, header_format)

    for row, data in enumerate(accounts):
        acc_id = data[0]
        acc_name = data[1]
        sheet_tb.write(row + 3, 0, acc_id, cell_format)
        sheet_tb.write(row + 3, 1, acc_name, cell_format)
        sheet_tb.write_formula(row + 3, 2, f"=SUMIF('القيود اليومية'!$D$4:$D$203, A{row+4}, 'القيود اليومية'!$F$4:$F$203)", num_format)
        sheet_tb.write_formula(row + 3, 3, f"=SUMIF('القيود اليومية'!$D$4:$D$203, A{row+4}, 'القيود اليومية'!$G$4:$G$203)", num_format)
        sheet_tb.write_formula(row + 3, 4, f"=C{row+4}-D{row+4}", num_format)

    # --- 6. Income Statement (قائمة الدخل) ---
    sheet_is = workbook.add_worksheet('قائمة الدخل')
    sheet_is.right_to_left()
    sheet_is.set_column('A:B', 25)
    sheet_is.merge_range('A1:B1', 'قائمة الدخل', title_format)

    sheet_is.write(2, 0, 'البند', header_format)
    sheet_is.write(2, 1, 'المبلغ', header_format)

    # Index-based mapping from accounts list
    # accounts[6] is 401 (Sales), row in TB is row+3+1 = 10
    sheet_is.write(3, 0, 'إيرادات المبيعات', cell_format)
    sheet_is.write_formula(3, 1, "=-'ميزان المراجعة'!E10", num_format)

    sheet_is.write(4, 0, 'المشتريات', cell_format)
    sheet_is.write_formula(4, 1, "'ميزان المراجعة'!E11", num_format)

    sheet_is.write(5, 0, 'الرواتب', cell_format)
    sheet_is.write_formula(5, 1, "'ميزان المراجعة'!E12", num_format)

    sheet_is.write(6, 0, 'الإيجار', cell_format)
    sheet_is.write_formula(6, 1, "'ميزان المراجعة'!E13", num_format)

    sheet_is.write(8, 0, 'صافي الربح / الخسارة', header_format)
    sheet_is.write_formula(8, 1, "=B4-SUM(B5:B7)", num_format)

    # --- 7. Balance Sheet (الميزانية العمومية) ---
    sheet_bs = workbook.add_worksheet('الميزانية العمومية')
    sheet_bs.right_to_left()
    sheet_bs.set_column('A:D', 20)
    sheet_bs.merge_range('A1:D1', 'الميزانية العمومية', title_format)

    sheet_bs.write(2, 0, 'الأصول', header_format)
    sheet_bs.write(2, 1, 'المبلغ', header_format)
    sheet_bs.write(2, 2, 'الالتزامات وحقوق الملكية', header_format)
    sheet_bs.write(2, 3, 'المبلغ', header_format)

    # Assets (101-104)
    sheet_bs.write(3, 0, 'الصندوق', cell_format)
    sheet_bs.write_formula(3, 1, "'ميزان المراجعة'!E4", num_format)
    sheet_bs.write(4, 0, 'البنك', cell_format)
    sheet_bs.write_formula(4, 1, "'ميزان المراجعة'!E5", num_format)
    sheet_bs.write(5, 0, 'المدينون', cell_format)
    sheet_bs.write_formula(5, 1, "'ميزان المراجعة'!E6", num_format)
    sheet_bs.write(6, 0, 'المخزون', cell_format)
    sheet_bs.write_formula(6, 1, "'ميزان المراجعة'!E7", num_format)

    # Liabilities & Equity (201, 301, Net Profit)
    sheet_bs.write(3, 2, 'الدائنون', cell_format)
    sheet_bs.write_formula(3, 3, "=-'ميزان المراجعة'!E8", num_format)
    sheet_bs.write(4, 2, 'رأس المال', cell_format)
    sheet_bs.write_formula(4, 3, "=-'ميزان المراجعة'!E9", num_format)
    sheet_bs.write(5, 2, 'صافي أرباح الفترة', cell_format)
    sheet_bs.write_formula(5, 3, "='قائمة الدخل'!B9", num_format)

    # Totals
    sheet_bs.write(8, 0, 'إجمالي الأصول', header_format)
    sheet_bs.write_formula(8, 1, "=SUM(B4:B7)", num_format)
    sheet_bs.write(8, 2, 'إجمالي الالتزامات وحقوق الملكية', header_format)
    sheet_bs.write_formula(8, 3, "=SUM(D4:D6)", num_format)

    workbook.close()
    print(f"Excel file '{filename}' created successfully.")

if __name__ == "__main__":
    create_accounting_program('accounting_program.xlsx')
