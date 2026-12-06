
// 1. 获取网页上的元素
const form = document.getElementById("transaction-form");
const submitButton = document.getElementById("submit-button");
const cancelEditButton = document.getElementById("cancel-edit-button");

// 获取弹出修改窗口中的元素
const editModal = document.getElementById("edit-modal");
const editType = document.getElementById("edit-type");
const editAmount = document.getElementById("edit-amount");
const editCategory = document.getElementById("edit-category");
const editDate = document.getElementById("edit-date");
const editNote = document.getElementById("edit-note");

const saveEditButton = document.getElementById("save-edit-button");
const closeEditButton = document.getElementById("close-edit-button");

// 获取删除确认窗口中的元素
const deleteModal = document.getElementById("delete-modal");
const confirmDeleteButton = document.getElementById("confirm-delete-button");
const cancelDeleteButton = document.getElementById("cancel-delete-button");


const exportButton = document.getElementById("export-button");
const importFile = document.getElementById("import-file");

const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expense");
const balanceDisplay = document.getElementById("total-balance");

const transactionList = document.getElementById("transaction-list");

const expenseChartCanvas = document.getElementById("expense-chart");
const monthFilter = document.getElementById("month-filter");
const transactionSearch = document.getElementById("transaction-search");
const typeFilter = document.getElementById("type-filter");
const summaryTitle = document.getElementById("summary-title");
const noExpenseMessage = document.getElementById("no-expense-message");

let expenseChart = null;
let editingIndex = null;
let deletingIndex = null;

// 2. 创建一个数组，用来存放记账记录
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// 保存记账数据到浏览器
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// 3. 设置金额显示格式
function formatMoney(amount) {
    return "₩" + amount.toLocaleString("ko-KR");
}

// 4.// 计算本月收入、支出和余额
function updateSummary() {

    let income = 0;
    let expense = 0;

    // 获取当前年月
   const selectedMonth = monthFilter.value;
   summaryTitle.textContent = selectedMonth.replace("-", "年") + "月财务概览";

    // 只统计本月的账单
    transactions.forEach(function(transaction) {

        if (transaction.date.startsWith(selectedMonth)) {

            if (transaction.type === "income") {
                income += transaction.amount;
            } else {
                expense += transaction.amount;
            }

        }

    });

    let balance = income - expense;

    incomeDisplay.textContent = formatMoney(income);
    expenseDisplay.textContent = formatMoney(expense);
    balanceDisplay.textContent = formatMoney(balance);
}

// 消费分类统计图表
function updateExpenseChart() {

    // 统计每个分类的支出
    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense" && transaction.date.startsWith(monthFilter.value)) {

            if (categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] += transaction.amount;
            } else {
                categoryTotals[transaction.category] = transaction.amount;
            }

        }

    });

    // 获取分类名称
    const categories = Object.keys(categoryTotals);

    // 获取每个分类对应的金额
    const amounts = Object.values(categoryTotals);

    // 如果之前已经有图表，就先删除
    if (expenseChart) {
        expenseChart.destroy();
    }
    if (amounts.length === 0) {
    expenseChartCanvas.style.display = "none";
    noExpenseMessage.style.display = "block";
    return;
}

expenseChartCanvas.style.display = "block";
noExpenseMessage.style.display = "none";

 // 创建新的饼图
expenseChart = new Chart(expenseChartCanvas, {

    type: "doughnut",

    data: {
        labels: categories,

        datasets: [{
            label: "消费金额",
            data: amounts
        }]
    },

    // 启用百分比标签插件
    plugins: [ChartDataLabels],

    options: {
        responsive: true,

        plugins: {

            // 分类名称显示在图表下方
            legend: {
                position: "bottom"
            },

            // 圆环内部显示百分比
            datalabels: {
                color: "#ffffff",

                font: {
                    weight: "bold",
                    size: 14
                },

                formatter: function(value, context) {

                    const data = context.chart.data.datasets[0].data;

                    const total = data.reduce(function(sum, number) {
                        return sum + number;
                    }, 0);

                    if (total === 0) {
                        return "0%";
                    }

                    return (value / total * 100).toFixed(1) + "%";
                }
            }

        }
    }

});

}


// 5. 显示记账记录（按照选择的月份筛选）
function renderTransactions() {

    transactionList.innerHTML = "";

    const selectedMonth = monthFilter.value;
    const searchKeyword = transactionSearch.value.trim().toLowerCase();
    const selectedType = typeFilter.value;

    const filteredTransactions = transactions
        .map(function(transaction, index) {
            return {
                ...transaction,
                originalIndex: index
            };
        })
      .filter(function(transaction) {
    const matchesMonth = transaction.date.startsWith(selectedMonth);

    const matchesSearch =
        transaction.category.toLowerCase().includes(searchKeyword) ||
        (transaction.note || "").toLowerCase().includes(searchKeyword);
        const matchesType =
    selectedType === "all" || transaction.type === selectedType;

   return matchesMonth && matchesSearch && matchesType;
})
.sort(function(a, b) {
    return b.date.localeCompare(a.date);
});

    if (filteredTransactions.length === 0) {
        transactionList.textContent = "这个月暂时还没有记账记录。";
        return;
    }

    filteredTransactions.forEach(function(transaction) {

        const item = document.createElement("div");

        const name = document.createElement("p");
        name.textContent = transaction.category + " · " + transaction.note;

        const amount = document.createElement("p");

        if (transaction.type === "income") {
            amount.textContent = "+" + formatMoney(transaction.amount);
        } else {
            amount.textContent = "-" + formatMoney(transaction.amount);
        }

        const date = document.createElement("p");
        date.textContent = transaction.date;

        // 创建删除按钮
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "删除";

        const editButton = document.createElement("button");
editButton.textContent = "修改";

editButton.addEventListener("click", function() {

    editingIndex = transaction.originalIndex;

    editType.value = transaction.type;
    editAmount.value = transaction.amount;
    editCategory.value = transaction.category;
    editDate.value = transaction.date;
    editNote.value = transaction.note || "";

    editModal.style.display = "flex";

});


        
deleteButton.addEventListener("click", function() {

    deletingIndex = transaction.originalIndex;

    deleteModal.style.display = "flex";

});


        item.appendChild(name);
        item.appendChild(amount);
        item.appendChild(date);
        item.appendChild(deleteButton);
        item.appendChild(editButton);

        transactionList.appendChild(item);

    });
}


// 6. 监听记账表单的提交
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const type = document.getElementById("type").value;
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const note = document.getElementById("note").value;

    if (amount <= 0) {
        alert("请输入大于 0 的金额！");
        return;
    }

    const transaction = {
        type: type,
        amount: amount,
        category: category,
        date: date,
        note: note
    };

    if (editingIndex !== null) {
        transactions[editingIndex] = transaction;
        editingIndex = null;
        submitButton.textContent = "添加记录";
    } else {
        transactions.push(transaction);
    }

    saveTransactions();

    const today = new Date();

    monthFilter.value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0");

    updateSummary();
    renderTransactions();
    updateExpenseChart();

    form.reset();

});

// 7. 设置日期为今天
document.getElementById("date").value =
    new Date().toISOString().slice(0, 10);

// 8. 页面初次打开时更新数据
updateSummary();
renderTransactions();
updateExpenseChart();
monthFilter.addEventListener("change", function() {
    updateSummary();
    renderTransactions();
    updateExpenseChart();
});
transactionSearch.addEventListener("input", function() {
    renderTransactions();
});
typeFilter.addEventListener("change", function() {
    renderTransactions();
});
// 取消修改账单
cancelEditButton.addEventListener("click", function() {

    editingIndex = null;

    form.reset();

    submitButton.textContent = "添加记录";

    cancelEditButton.style.display = "none";

});
// 解析 CSV 文件内容
function parseCSV(text) {

    const rows = [];
    let row = [];
    let value = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {

        const char = text[i];

        if (char === '"') {

            if (inQuotes && text[i + 1] === '"') {
                value += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }

        } else if (char === "," && !inQuotes) {

            row.push(value);
            value = "";

        } else if ((char === "\n" || char === "\r") && !inQuotes) {

            row.push(value);
            rows.push(row);

            row = [];
            value = "";

            if (char === "\r" && text[i + 1] === "\n") {
                i++;
            }

        } else {

            value += char;

        }
    }

    if (value !== "" || row.length > 0) {
        row.push(value);
        rows.push(row);
    }

    return rows;
}
// 导出账单为 CSV 文件
exportButton.addEventListener("click", function() {

    const headers = ["收支类型", "金额", "分类", "日期", "备注"];

    const rows = transactions.map(function(item) {
        return [
            item.type === "income" ? "收入" : "支出",
            item.amount,
            item.category,
            item.date,
            item.note || ""
        ];
    });

    const csvContent = [headers, ...rows]
        .map(function(row) {
            return row.map(function(value) {
                return '"' + String(value).replace(/"/g, '""') + '"';
            }).join(",");
        }).join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "Smart-Ledger-账单.csv";
    link.click();

    URL.revokeObjectURL(url);

});

 // 读取并导入 CSV 文件
importFile.addEventListener("change", function() {

    const file = importFile.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        const text = event.target.result.replace(/^\uFEFF/, "");
        const rows = parseCSV(text).filter(function(row) {
            return row.some(function(value) {
                return value.trim() !== "";
            });
        });

        const headers = ["收支类型", "金额", "分类", "日期", "备注"];

        if (rows.length < 2 ||
            headers.some(function(header, index) {
                return rows[0][index] !== header;
            })) {

            alert("文件格式不正确，请选择 Smart Ledger 导出的 CSV 文件。");
            importFile.value = "";
            return;
        }

        const importedTransactions = [];
        let hasError = false;

        for (let i = 1; i < rows.length; i++) {

            const row = rows[i];

            const type = row[0];
            const amount = Number(row[1]);
            const category = row[2];
            const date = row[3];
            const note = row[4] || "";

            if (
                row.length !== 5 ||
                (type !== "收入" && type !== "支出") ||
                !Number.isFinite(amount) ||
                amount <= 0 ||
                !category ||
                !/^\d{4}-\d{2}-\d{2}$/.test(date)
            ) {
                hasError = true;
                break;
            }

            importedTransactions.push({
                type: type === "收入" ? "income" : "expense",
                amount: amount,
                category: category,
                date: date,
                note: note
            });
        }

        if (hasError || importedTransactions.length === 0) {
            alert("导入失败：文件中存在错误数据或没有有效账单。");
            importFile.value = "";
            return;
        }

        const confirmed = confirm(
            "检测到 " + importedTransactions.length +
            " 条账单，是否导入？原有账单不会被覆盖。"
        );

        if (confirmed) {

            transactions.push(...importedTransactions);

            saveTransactions();
            updateSummary();
            renderTransactions();
            updateExpenseChart();

            alert("成功导入 " + importedTransactions.length + " 条账单！");

        }

        importFile.value = "";

    };

    reader.onerror = function() {
        alert("文件读取失败，请重新选择文件。");
        importFile.value = "";
    };

    reader.readAsText(file, "UTF-8");

});

// 保存弹窗中的账单修改
saveEditButton.addEventListener("click", function() {

    if (editingIndex === null) {
        return;
    }

    const amount = Number(editAmount.value);
    const category = editCategory.value.trim();
    const date = editDate.value;

    if (
        !editType.value ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !date
    ) {
        alert("请正确填写账单信息！");
        return;
    }

    transactions[editingIndex] = {
        type: editType.value,
        amount: amount,
        category: category,
        date: date,
        note: editNote.value
    };

    editingIndex = null;

    saveTransactions();
    updateSummary();
    renderTransactions();
    updateExpenseChart();

    editModal.style.display = "none";

});

// 取消弹窗修改
closeEditButton.addEventListener("click", function() {

    editingIndex = null;

    editModal.style.display = "none";

});


// 确认删除账单
confirmDeleteButton.addEventListener("click", function() {

    if (deletingIndex === null) {
        return;
    }

    transactions.splice(deletingIndex, 1);

    deletingIndex = null;

    saveTransactions();
    updateSummary();
    renderTransactions();
    updateExpenseChart();

    deleteModal.style.display = "none";

});

// 取消删除账单
cancelDeleteButton.addEventListener("click", function() {

    deletingIndex = null;

    deleteModal.style.display = "none";

});

