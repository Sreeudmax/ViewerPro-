const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSYSzgMMPIO1ysnTqzUgm0Cvovbo3bFwA5M-EtPea5BqkkyNKLCMPJF4s5lG4i9NE8uhmwV7eCtTdim/pub?output=csv';

let appData = []; 
let headers = []; 

const listView = document.getElementById('listView');
const loading = document.getElementById('loading');
const searchInput = document.getElementById('searchInput');
const refreshBtn = document.getElementById('refreshBtn');
const detailModal = document.getElementById('detailModal');
const detailContent = document.getElementById('detailContent');
const closeModal = document.getElementById('closeModal');

async function fetchData() {
    showLoading(true);
    Papa.parse(SHEET_CSV_URL, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            appData = results.data;
            headers = results.meta.fields;
            renderList(appData);
            showLoading(false);
        },
        error: function(err) {
            loading.innerHTML = `<p style="color:#ef4444">Failed to connect to source.</p>`;
        }
    });
}

function renderList(data) {
    listView.innerHTML = '';
    
    if (data.length === 0) {
        listView.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:4rem; color:var(--text-muted);">No entries found.</div>';
        return;
    }

    data.forEach((row) => {
        // Fallback for missing titles
        const mainTitle = row[headers[1]] || 'Record Entry'; 
        const dateStamp = row[headers[0]] || 'Unspecified Date';

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-title">${mainTitle}</div>
            <div class="card-date">${dateStamp}</div>
        `;
        
        card.addEventListener('click', () => openDetailView(row));
        listView.appendChild(card);
    });
}

function openDetailView(rowData) {
    detailContent.innerHTML = '<h2 style="margin-bottom:1.5rem; font-weight:800; color:var(--primary)">Entry Details</h2>';
    
    headers.forEach(key => {
        if (rowData[key]) {
            const item = document.createElement('div');
            item.className = 'detail-item';
            item.innerHTML = `
                <div class="detail-label">${key}</div>
                <div class="detail-value">${rowData[key]}</div>
            `;
            detailContent.appendChild(item);
        }
    });

    detailModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Stop background scroll
}

closeModal.addEventListener('click', () => {
    detailModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
});

detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) {
        detailModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
});

searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredData = appData.filter(row => 
        Object.values(row).some(val => String(val).toLowerCase().includes(searchTerm))
    );
    renderList(filteredData);
});

refreshBtn.addEventListener('click', () => {
    searchInput.value = '';
    fetchData();
});

function showLoading(isLoading) {
    if (isLoading) {
        loading.classList.remove('hidden');
        listView.classList.add('hidden');
    } else {
        loading.classList.add('hidden');
        listView.classList.remove('hidden');
    }
}

fetchData();
