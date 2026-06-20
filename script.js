// Set today's date when page loads
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('invoiceDate').valueAsDate = new Date();
    calculateTotals();
});

// Calculate on input change
const itemsBody = document.getElementById('itemsBody');
itemsBody.addEventListener('change', calculateTotals);
itemsBody.addEventListener('input', calculateTotals);

/**
 * Calculate all invoice totals
 */
function calculateTotals() {
    let subtotal = 0;
    let totalGst = 0;

    const rows = document.querySelectorAll('.item-row');
    rows.forEach(row => {
        const quantity = parseFloat(row.querySelector('.quantity').value) || 0;
        const rate = parseFloat(row.querySelector('.rate').value) || 0;
        const gstRate = parseFloat(row.querySelector('.gst-rate').value) || 0;

        const amount = quantity * rate;
        const gstAmount = (amount * gstRate) / 100;
        const total = amount + gstAmount;

        row.querySelector('.amount').value = amount.toFixed(2);
        row.querySelector('.gst-amount').value = gstAmount.toFixed(2);
        row.querySelector('.total').value = total.toFixed(2);

        subtotal += amount;
        totalGst += gstAmount;
    });

    const grandTotal = subtotal + totalGst;

    // Update summary display
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('totalGst').textContent = totalGst.toFixed(2);
    document.getElementById('grandTotal').textContent = grandTotal.toFixed(2);

    updatePreview();
}

/**
 * Add a new item row to the table
 */
function addRow() {
    const newRow = document.createElement('tr');
    newRow.className = 'item-row';
    newRow.innerHTML = `
        <td><input type="text" class="description" placeholder="Item Description"></td>
        <td><input type="number" class="quantity" value="1" min="1" step="1"></td>
        <td><input type="number" class="rate" value="0" min="0" step="0.01"></td>
        <td><input type="number" class="amount" readonly value="0"></td>
        <td><select class="gst-rate"><option value="5">5%</option><option value="12" selected>12%</option><option value="18">18%</option><option value="28">28%</option><option value="0">0% (Exempt)</option></select></td>
        <td><input type="number" class="gst-amount" readonly value="0"></td>
        <td><input type="number" class="total" readonly value="0"></td>
        <td><button type="button" class="btn-danger" onclick="removeRow(this)">Remove</button></td>
    `;
    itemsBody.appendChild(newRow);
    newRow.addEventListener('change', calculateTotals);
    newRow.addEventListener('input', calculateTotals);
}

/**
 * Remove an item row from the table
 */
function removeRow(btn) {
    if (document.querySelectorAll('.item-row').length > 1) {
        btn.closest('tr').remove();
        calculateTotals();
    } else {
        alert('You must have at least one item!');
    }
}

/**
 * Update the invoice preview with current form data
 */
function updatePreview() {
    // Update business details in preview
    document.getElementById('preBusinessName').textContent = document.getElementById('businessName').value || 'Business Name';
    document.getElementById('preGstNo').textContent = document.getElementById('gstNo').value || 'GSTIN';
    document.getElementById('preInvoiceNo').textContent = document.getElementById('invoiceNo').value || 'INV-001';
    document.getElementById('preBusinessAddr').textContent = document.getElementById('businessAddr').value || 'Business Address';

    // Format and display invoice date
    const dateInput = document.getElementById('invoiceDate').value;
    if (dateInput) {
        const date = new Date(dateInput);
        document.getElementById('preInvoiceDate').textContent = date.toLocaleDateString('en-IN');
    }

    // Update customer details in preview
    document.getElementById('preCustomerName').textContent = document.getElementById('customerName').value || 'Customer Name';
    document.getElementById('preCustomerAddr').textContent = document.getElementById('customerAddr').value || 'Customer Address';

    // Update items in preview table
    const previewItems = document.getElementById('invoiceItemsPreview');
    previewItems.innerHTML = '';

    const rows = document.querySelectorAll('.item-row');
    rows.forEach(row => {
        const desc = row.querySelector('.description').value || 'Item';
        const qty = parseFloat(row.querySelector('.quantity').value) || 0;
        const rate = parseFloat(row.querySelector('.rate').value) || 0;
        const amount = parseFloat(row.querySelector('.amount').value) || 0;
        const gstRate = row.querySelector('.gst-rate').value;
        const gstAmount = parseFloat(row.querySelector('.gst-amount').value) || 0;
        const total = parseFloat(row.querySelector('.total').value) || 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${desc}</td>
            <td style="text-align: right;">${qty}</td>
            <td style="text-align: right;">₹${rate.toFixed(2)}</td>
            <td style="text-align: right;">₹${amount.toFixed(2)}</td>
            <td style="text-align: center;">${gstRate}%</td>
            <td style="text-align: right;">₹${gstAmount.toFixed(2)}</td>
            <td style="text-align: right;">₹${total.toFixed(2)}</td>
        `;
        previewItems.appendChild(tr);
    });

    // Update totals in preview
    document.getElementById('preSub').textContent = document.getElementById('subtotal').textContent;
    document.getElementById('preGstTotal').textContent = document.getElementById('totalGst').textContent;
    document.getElementById('preGrand').textContent = document.getElementById('grandTotal').textContent;
    document.getElementById('preNotes').textContent = document.getElementById('notes').value || '';
}

/**
 * Toggle invoice preview visibility
 */
function togglePreview() {
    const preview = document.getElementById('invoicePreview');
    preview.classList.toggle('hidden');
    if (!preview.classList.contains('hidden')) {
        updatePreview();
    }
}

/**
 * Download invoice as PDF
 */
function downloadPDF() {
    updatePreview();
    const element = document.getElementById('printableInvoice');
    const invoiceNo = document.getElementById('invoiceNo').value || 'invoice';
    
    const opt = {
        margin: 10,
        filename: `invoice-${invoiceNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };
    
    html2pdf().set(opt).from(element).save();
}

/**
 * Print the invoice
 */
function printInvoice() {
    updatePreview();
    window.print();
}

/**
 * Reset the entire form
 */
function resetForm() {
    if (confirm('Are you sure you want to reset all fields?')) {
        document.getElementById('invoiceForm').reset();
        document.getElementById('invoiceDate').valueAsDate = new Date();
        calculateTotals();
    }
}
