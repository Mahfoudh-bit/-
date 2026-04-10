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
        'size': 14,
        'align': 'center',
        'valign': 'vcenter',
    })

    # --- 1. Chart of Accounts (دليل الحسابات) ---
    sheet_accounts = workbook.add_worksheet('دليل الحسابات')
    sheet_accounts.right_to_left()
    sheet_accounts.set_column('A:C', 20)

    sheet_accounts.write('A1', 'برنامج محاسبي متكامل', title_format)
    sheet_accounts.merge_range('A1:C1', 'دليل الحسابات', title_format)

    headers = ['رقم الحساب', 'اسم الحساب', 'نوع الحساب']
    for col, header in enumerate(headers):
        sheet_accounts.write(2, col, header, header_format)

    accounts = [
        ['101', 'الصندوق', 'أصول'],
        ['102', 'البنك', 'أصول'],
        ['103', 'المدينون', 'أصول'],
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

    # --- 2. General Journal (القيود اليومية) ---
    sheet_journal = workbook.add_worksheet('القيود اليومية')
    sheet_journal.right_to_left()
    sheet_journal.set_column('A:G', 15)

    sheet_journal.merge_range('A1:G1', 'دفتر القيود اليومية', title_format)

    headers = ['التاريخ', 'المرجع', 'البيان', 'رقم الحساب', 'اسم الحساب', 'مدين', 'دائن']
    for col, header in enumerate(headers):
        sheet_journal.write(2, col, header, header_format)

    # Add some sample entries or leave empty rows for user input
    # Formulas to fetch account name based on ID could be added here if we had more complex setup,
    # but for simplicity we let user input or use static naming.
    # In a real Excel, VLOOKUP would be used.

    for row in range(3, 103): # 100 rows for entries
        sheet_journal.write(row, 0, '', cell_format)
        sheet_journal.write(row, 1, '', cell_format)
        sheet_journal.write(row, 2, '', cell_format)
        sheet_journal.write(row, 3, '', cell_format)
        sheet_journal.write(row, 4, '', cell_format)
        sheet_journal.write(row, 5, 0, num_format)
        sheet_journal.write(row, 6, 0, num_format)

    # --- 3. Trial Balance (ميزان المراجعة) ---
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

        # SUMIF formulas from Journal
        # Journal is 'القيود اليومية', Account ID is column D (index 3), Debit is F (5), Credit is G (6)
        sheet_tb.write_formula(row + 3, 2, f"=SUMIF('القيود اليومية'!$D$4:$D$103, A{row+4}, 'القيود اليومية'!$F$4:$F$103)", num_format)
        sheet_tb.write_formula(row + 3, 3, f"=SUMIF('القيود اليومية'!$D$4:$D$103, A{row+4}, 'القيود اليومية'!$G$4:$G$103)", num_format)
        sheet_tb.write_formula(row + 3, 4, f"=C{row+4}-D{row+4}", num_format)

    # --- 4. Income Statement (قائمة الدخل) ---
    sheet_is = workbook.add_worksheet('قائمة الدخل')
    sheet_is.right_to_left()
    sheet_is.set_column('A:B', 25)

    sheet_is.merge_range('A1:B1', 'قائمة الدخل', title_format)

    sheet_is.write(2, 0, 'البند', header_format)
    sheet_is.write(2, 1, 'المبلغ', header_format)

    sheet_is.write(3, 0, 'إيرادات المبيعات', cell_format)
    sheet_is.write_formula(3, 1, "=-'ميزان المراجعة'!E9", num_format) # Assuming 401 is at row 9 of TB (row 3 + index 5 + 1) -> Actually accounts[5] is 401. So index 5. Row in TB is row+3. index 5 is row 8. E9 is correct.

    sheet_is.write(4, 0, 'المشتريات', cell_format)
    sheet_is.write_formula(4, 1, "'ميزان المراجعة'!E10", num_format)

    sheet_is.write(5, 0, 'الرواتب', cell_format)
    sheet_is.write_formula(5, 1, "'ميزان المراجعة'!E11", num_format)

    sheet_is.write(6, 0, 'الإيجار', cell_format)
    sheet_is.write_formula(6, 1, "'ميزان المراجعة'!E12", num_format)

    sheet_is.write(8, 0, 'صافي الربح / الخسارة', header_format)
    sheet_is.write_formula(8, 1, "=B4-SUM(B5:B7)", num_format)

    # --- 5. Balance Sheet (الميزانية العمومية) ---
    sheet_bs = workbook.add_worksheet('الميزانية العمومية')
    sheet_bs.right_to_left()
    sheet_bs.set_column('A:D', 20)

    sheet_bs.merge_range('A1:D1', 'الميزانية العمومية', title_format)

    sheet_bs.write(2, 0, 'الأصول', header_format)
    sheet_bs.write(2, 1, 'المبلغ', header_format)
    sheet_bs.write(2, 2, 'الالتزامات وحقوق الملكية', header_format)
    sheet_bs.write(2, 3, 'المبلغ', header_format)

    # Assets
    sheet_bs.write(3, 0, 'الصندوق', cell_format)
    sheet_bs.write_formula(3, 1, "'ميزان المراجعة'!E4", num_format)
    sheet_bs.write(4, 0, 'البنك', cell_format)
    sheet_bs.write_formula(4, 1, "'ميزان المراجعة'!E5", num_format)
    sheet_bs.write(5, 0, 'المدينون', cell_format)
    sheet_bs.write_formula(5, 1, "'ميزان المراجعة'!E6", num_format)

    # Liabilities & Equity
    sheet_bs.write(3, 2, 'الدائنون', cell_format)
    sheet_bs.write_formula(3, 3, "=-'ميزان المراجعة'!E7", num_format)
    sheet_bs.write(4, 2, 'رأس المال', cell_format)
    sheet_bs.write_formula(4, 3, "=-'ميزان المراجعة'!E8", num_format)
    sheet_bs.write(5, 2, 'صافي أرباح الفترة', cell_format)
    sheet_bs.write_formula(5, 3, "='قائمة الدخل'!B9", num_format)

    # Totals
    sheet_bs.write(7, 0, 'إجمالي الأصول', header_format)
    sheet_bs.write_formula(7, 1, "=SUM(B4:B6)", num_format)
    sheet_bs.write(7, 2, 'إجمالي الالتزامات وحقوق الملكية', header_format)
    sheet_bs.write_formula(7, 3, "=SUM(D4:D6)", num_format)

    workbook.close()
    print(f"Excel file '{filename}' created successfully.")

if __name__ == "__main__":
    create_accounting_program('accounting_program.xlsx')
