export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. Ambil semua Daftar Akun beserta tipenya
    const accounts = await executeOdoo("account.account", "search_read", [
      [[]],
      { fields: ["name", "account_type"] },
    ]);

    // 2. Ambil semua baris jurnal yang sudah tervalidasi (Posted)
    const journalLines = await executeOdoo("account.move.line", "search_read", [
      [
        [
          ["parent_state", "=", "posted"],
          ["account_id", "!=", false],
        ],
      ],
      { fields: ["account_id", "balance"], limit: 5000 },
    ]);

    // 3. Gabungkan saldo ke masing-masing akun
    const accountMap = {};
    accounts.forEach((acc) => {
      accountMap[acc.id] = {
        name: acc.name,
        type: acc.account_type,
        balance: 0,
      };
    });

    journalLines.forEach((line) => {
      const accId = line.account_id[0];
      if (accountMap[accId]) {
        accountMap[accId].balance += line.balance;
      }
    });

    // 4. Pisahkan menjadi P&L dan Balance Sheet berdasarkan Tipe Akun Odoo 16+
    const report = {
      profitAndLoss: {
        income: [],
        expense: [],
        totalIncome: 0,
        totalExpense: 0,
        netProfit: 0,
      },
      balanceSheet: {
        assets: [],
        liabilities: [],
        equity: [],
        totalAssets: 0,
        totalLiabilities: 0,
        totalEquity: 0,
      },
    };

    Object.values(accountMap).forEach((acc) => {
      if (acc.balance === 0) return; // Abaikan akun kosong

      const type = acc.type.toLowerCase();
      // Odoo secara default menyimpan balance Income & Equity dalam bentuk minus (-), kita balikkan (* -1) agar mudah dibaca
      const balance = acc.balance;
      const invertedBalance = acc.balance * -1;

      // P&L: Pendapatan & Beban
      if (type.includes("income")) {
        report.profitAndLoss.income.push({
          name: acc.name,
          balance: invertedBalance,
        });
        report.profitAndLoss.totalIncome += invertedBalance;
      } else if (type.includes("expense") || type.includes("cost_of_goods")) {
        report.profitAndLoss.expense.push({ name: acc.name, balance: balance });
        report.profitAndLoss.totalExpense += balance;
      }
      // Balance Sheet: Aset, Kewajiban, Modal
      else if (
        type.includes("asset") ||
        type.includes("bank") ||
        type.includes("cash") ||
        type.includes("receivable")
      ) {
        report.balanceSheet.assets.push({ name: acc.name, balance: balance });
        report.balanceSheet.totalAssets += balance;
      } else if (type.includes("liability") || type.includes("payable")) {
        report.balanceSheet.liabilities.push({
          name: acc.name,
          balance: invertedBalance,
        });
        report.balanceSheet.totalLiabilities += invertedBalance;
      } else if (
        type.includes("equity") ||
        type.includes("retained_earnings")
      ) {
        report.balanceSheet.equity.push({
          name: acc.name,
          balance: invertedBalance,
        });
        report.balanceSheet.totalEquity += invertedBalance;
      }
    });

    // Hitung Laba Bersih
    report.profitAndLoss.netProfit =
      report.profitAndLoss.totalIncome - report.profitAndLoss.totalExpense;

    return NextResponse.json(report);
  } catch (error) {
    console.error("API Error Financial Reports:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
