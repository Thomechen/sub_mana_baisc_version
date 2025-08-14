// 订阅管理助手应用

// 全局变量
let subscriptions = []; // 存储所有订阅
let exchangeRate = { CNY: 1, TWD: 4.4 }; // 汇率: 1 CNY = 4.4 TWD (示例)

// DOM 元素
const subscriptionForm = document.getElementById('subscription-form');
const subscriptionName = document.getElementById('subscription-name');
const subscriptionAmount = document.getElementById('subscription-amount');
const subscriptionCurrency = document.getElementById('subscription-currency');
const subscriptionCycle = document.getElementById('subscription-cycle');
const addSubscriptionBtn = document.getElementById('add-subscription');
const subscriptionList = document.getElementById('subscription-list');
const monthlyTotalCNY = document.getElementById('monthly-total-cny');
const monthlyTotalTWD = document.getElementById('monthly-total-twd');
const yearlyTotalCNY = document.getElementById('yearly-total-cny');
const convertAmount = document.getElementById('convert-amount');
const convertFrom = document.getElementById('convert-from');
const convertTo = document.getElementById('convert-to');
const convertButton = document.getElementById('convert-button');
const conversionResult = document.getElementById('conversion-result');
const exchangeRateDisplay = document.getElementById('exchange-rate');

// 初始化应用
function initApp() {
    // 设置汇率显示
    updateExchangeRateDisplay();

    // 添加订阅按钮事件监听
    addSubscriptionBtn.addEventListener('click', addSubscription);

    // 换算按钮事件监听
    convertButton.addEventListener('click', performConversion);

    // 监听货币选择变化，更新汇率显示
    convertFrom.addEventListener('change', updateExchangeRateDisplay);
    convertTo.addEventListener('change', updateExchangeRateDisplay);

    // 初始渲染订阅列表
    renderSubscriptionList();
    updateStatistics();
}

// 添加订阅
function addSubscription() {
    // 获取表单值
    const name = subscriptionName.value.trim();
    const amount = parseFloat(subscriptionAmount.value);
    const currency = subscriptionCurrency.value;
    const cycle = subscriptionCycle.value;

    // 验证输入
    if (!name || isNaN(amount) || amount <= 0) {
        alert('请输入有效的订阅名称和金额');
        return;
    }

    // 创建订阅对象
    const subscription = {
        id: Date.now(), // 使用时间戳作为唯一ID
        name,
        amount,
        currency,
        cycle
    };

    // 添加到订阅数组
    subscriptions.push(subscription);

    // 清空表单
    subscriptionName.value = '';
    subscriptionAmount.value = '';

    // 更新UI
    renderSubscriptionList();
    updateStatistics();

    // 显示添加成功动画
    const successMsg = document.createElement('div');
    successMsg.className = 'bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mt-4 fade-in';
    successMsg.innerHTML = '<strong class="font-bold">添加成功!</strong> <span class="block sm:inline"> 订阅已添加到列表中。</span>';
    subscriptionForm.parentNode.appendChild(successMsg);

    // 3秒后移除成功消息
    setTimeout(() => {
        successMsg.remove();
    }, 3000);
}

// 渲染订阅列表
function renderSubscriptionList() {
    // 清空列表
    subscriptionList.innerHTML = '';

    // 检查是否有订阅
    if (subscriptions.length === 0) {
        subscriptionList.innerHTML = '<div class="text-gray-500 text-center py-8">暂无订阅，请添加订阅</div>';
        return;
    }

    // 渲染每个订阅
    subscriptions.forEach(subscription => {
        const item = document.createElement('div');
        item.className = 'subscription-item p-3 rounded-lg flex justify-between items-center fade-in';
        item.style.animationDelay = `${subscriptions.indexOf(subscription) * 0.1}s`;

        // 计算月付金额(CNY)
        let monthlyAmountCNY = 0;
        if (subscription.currency === 'CNY') {
            monthlyAmountCNY = subscription.amount;
        } else {
            monthlyAmountCNY = subscription.amount / exchangeRate.TWD;
        }

        // 根据周期调整月付金额
        if (subscription.cycle === 'quarterly') {
            monthlyAmountCNY = monthlyAmountCNY / 3;
        } else if (subscription.cycle === 'yearly') {
            monthlyAmountCNY = monthlyAmountCNY / 12;
        }

        // 计算显示金额
        const displayAmount = subscription.currency === 'CNY' ? 
            `¥${subscription.amount.toFixed(2)}` : 
            `NT$${subscription.amount.toFixed(2)}`;

        // 周期标签样式
        let cycleClass = '';
        let cycleText = '';
        if (subscription.cycle === 'monthly') {
            cycleClass = 'monthly';
            cycleText = '月付';
        } else if (subscription.cycle === 'quarterly') {
            cycleClass = 'quarterly';
            cycleText = '季度付';
        } else {
            cycleClass = 'yearly';
            cycleText = '年付';
        }

        // 设置订阅项HTML
        item.innerHTML = `
            <div>
                <div class="font-medium text-gray-800">${subscription.name}</div>
                <div class="text-sm text-gray-600">
                    ${displayAmount} <span class="cycle-badge ${cycleClass}">${cycleText}</span>
                </div>
            </div>
            <button class="delete-btn text-red-500 hover:text-red-700 transition-colors"
                    data-id="${subscription.id}">
                <i class="fa fa-trash"></i>
            </button>
        `;

        // 添加删除事件监听
        const deleteBtn = item.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteSubscription(subscription.id));

        // 添加到列表
        subscriptionList.appendChild(item);
    });
}

// 删除订阅
function deleteSubscription(id) {
    // 确认删除
    if (confirm('确定要删除这个订阅吗？')) {
        // 过滤掉要删除的订阅
        subscriptions = subscriptions.filter(sub => sub.id !== id);

        // 更新UI
        renderSubscriptionList();
        updateStatistics();
    }
}

// 更新统计信息
function updateStatistics() {
    // 计算总月付金额(CNY)
    let totalMonthlyCNY = 0;

    subscriptions.forEach(subscription => {
        // 计算月付金额(CNY)
        let monthlyAmountCNY = 0;
        if (subscription.currency === 'CNY') {
            monthlyAmountCNY = subscription.amount;
        } else {
            monthlyAmountCNY = subscription.amount / exchangeRate.TWD;
        }

        // 根据周期调整月付金额
        if (subscription.cycle === 'quarterly') {
            monthlyAmountCNY = monthlyAmountCNY / 3;
        } else if (subscription.cycle === 'yearly') {
            monthlyAmountCNY = monthlyAmountCNY / 12;
        }

        // 添加到总计
        totalMonthlyCNY += monthlyAmountCNY;
    });

    // 计算总月付金额(TWD)
    const totalMonthlyTWD = totalMonthlyCNY * exchangeRate.TWD;

    // 计算年付金额(CNY)
    const totalYearlyCNY = totalMonthlyCNY * 12;

    // 更新UI
    monthlyTotalCNY.textContent = `¥${totalMonthlyCNY.toFixed(2)}`;
    monthlyTotalTWD.textContent = `NT$${totalMonthlyTWD.toFixed(2)}`;
    yearlyTotalCNY.textContent = `¥${totalYearlyCNY.toFixed(2)}`;
}

// 更新汇率显示
function updateExchangeRateDisplay() {
    const from = convertFrom.value;
    const to = convertTo.value;

    let rateText = '';
    if (from === 'CNY' && to === 'TWD') {
        rateText = `1 CNY = ${exchangeRate.TWD} TWD`;
    } else if (from === 'TWD' && to === 'CNY') {
        rateText = `1 TWD = ${(1 / exchangeRate.TWD).toFixed(4)} CNY`;
    } else if (from === to) {
        rateText = `1 ${from} = 1 ${to}`;
    }

    exchangeRateDisplay.textContent = rateText;
}

// 执行货币换算
function performConversion() {
    const amount = parseFloat(convertAmount.value);
    const from = convertFrom.value;
    const to = convertTo.value;

    // 验证输入
    if (isNaN(amount) || amount <= 0) {
        alert('请输入有效的金额');
        return;
    }

    // 计算换算结果
    let result = 0;
    if (from === 'CNY' && to === 'TWD') {
        result = amount * exchangeRate.TWD;
    } else if (from === 'TWD' && to === 'CNY') {
        result = amount / exchangeRate.TWD;
    } else {
        result = amount; // 相同货币
    }

    // 格式化结果
    const formattedAmount = amount.toFixed(2);
    const formattedResult = result.toFixed(2);

    // 显示结果
    conversionResult.textContent = `${from === 'CNY' ? '¥' : 'NT$'}${formattedAmount} = ${to === 'CNY' ? '¥' : 'NT$'}${formattedResult}`;
    conversionResult.classList.remove('hidden');

    // 添加动画效果
    conversionResult.classList.add('fade-in');
    setTimeout(() => {
        conversionResult.classList.remove('fade-in');
    }, 500);
}

// 启动应用
initApp();