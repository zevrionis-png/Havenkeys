/* =========================================
   HAVENKEYS LAGOS — STOREFRONT & AGENT OS
========================================= */

const VENDOR_WHATSAPP = "2348140987265";
const VALID_OWNER_PINS = ["1234", "1233"];
const STORAGE_KEY = "havenkeys_lagos_v1";

const DEFAULT_DATA = {
  properties: [
    {
      id: 1,
      title: "3-Bedroom Waterfront Penthouse",
      location: "Lekki Phase 1, Lagos",
      type: "Short-Let",
      price: 140000,
      status: "Available",
      specs: "3 Beds · 3.5 Baths · Pool & 24/7 Power",
      image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 2,
      title: "4-Bedroom Contemporary Detached Duplex",
      location: "Chevron Drive, Lekki",
      type: "For Sale",
      price: 165000000,
      status: "Available",
      specs: "4 Beds · BQ · Governor's Consent",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 3,
      title: "Executive 2-Bed Serviced Loft",
      location: "Victoria Island, Lagos",
      type: "Short-Let",
      price: 95000,
      status: "Available",
      specs: "2 Beds · Fibre Wi-Fi · Smart Lock",
      image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
    },
    {
      id: 4,
      title: "Luxury 3-Bedroom Terrace Apartment",
      location: "Old Ikoyi, Lagos",
      type: "Annual Rent",
      price: 18000000,
      status: "Available",
      specs: "3 Beds · Elevator · Gym & Concierge",
      image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
    }
  ],
  leads: [
    {
      id: "HK-201",
      client: "Kunle Adeyemi",
      phone: "0803 555 0192",
      propertyTitle: "3-Bedroom Waterfront Penthouse",
      type: "Short-Let",
      details: "3 Nights · Check-in: 2026-12-18",
      value: 445000,
      status: "Stay Confirmed"
    },
    {
      id: "HK-202",
      client: "Ngozi Okafor",
      phone: "0812 440 8821",
      propertyTitle: "4-Bedroom Contemporary Detached Duplex",
      type: "For Sale",
      details: "In-Person Physical Tour · 2026-12-12",
      value: 165000000,
      status: "Inspection Scheduled"
    }
  ]
};

let appState = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_DATA);
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
})();

let activeFilter = "All";
let searchTerm = "";
let selectedProperty = null;
let isOwnerUnlocked = false;
let uploadedCompressedImage = "";

const formatNaira = n => "₦" + Number(n).toLocaleString("en-NG");

const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    alert("Storage limit reached. Try uploading a smaller photo or pasting an image URL.");
  }
};

/* =========================================
   1. RENDER PROPERTY LISTINGS
========================================= */
function renderProperties() {
  const grid = document.getElementById("propertyGrid");
  const filtered = appState.properties.filter(p => {
    const matchesType = activeFilter === "All" || p.type === activeFilter;
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm) ||
      p.location.toLowerCase().includes(searchTerm);
    return matchesType && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color:#64748b">No properties match your current filter.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const isUnavailable = p.status !== "Available";
    const priceSuffix = p.type === "Short-Let" ? " / night" : p.type === "Annual Rent" ? " / yr" : "";
    const ctaText = p.type === "Short-Let" ? "Book Stay" : "Book Inspection";

    return `
      <article class="prop-card">
        <div class="prop-img-wrap">
          <img src="${p.image}" alt="${p.title}" class="prop-img" />
          <span class="status-badge ${p.status.toLowerCase()}">${p.status}</span>
        </div>
        <div class="prop-body">
          <span class="prop-type">${p.type}</span>
          <h3>${p.title}</h3>
          <div class="prop-loc">📍 ${p.location}</div>
          <div class="prop-specs">${p.specs}</div>
          <div class="prop-foot">
            <strong class="prop-price">${formatNaira(p.price)}<small>${priceSuffix}</small></strong>
            <button type="button" class="book-btn" data-book="${p.id}" ${isUnavailable ? "disabled" : ""}>
              ${isUnavailable ? p.status : ctaText}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

document.getElementById("categoryTabs").addEventListener("click", e => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  activeFilter = btn.dataset.type;
  renderProperties();
});

document.getElementById("locationSearch").addEventListener("input", e => {
  searchTerm = e.target.value.trim().toLowerCase();
  renderProperties();
});

/* =========================================
   2. BOOKING & INSPECTION CALCULATOR
========================================= */
function updateCostBreakdown() {
  if (!selectedProperty) return;
  const box = document.getElementById("costBreakdownBox");

  if (selectedProperty.type === "Short-Let") {
    const nights = Math.max(1, Number(document.getElementById("numNights").value || 1));
    const staySubtotal = selectedProperty.price * nights;
    const cleaningFee = 25000;
    const grandTotal = staySubtotal + cleaningFee;

    box.innerHTML = `
      <div><span>${formatNaira(selectedProperty.price)} × ${nights} night(s)</span><strong>${formatNaira(staySubtotal)}</strong></div>
      <div><span>Serviced Cleaning Fee</span><strong>${formatNaira(cleaningFee)}</strong></div>
      <div class="grand-total"><span>Total Stay Estimate</span><strong>${formatNaira(grandTotal)}</strong></div>
    `;
  } else {
    const label = selectedProperty.type === "Annual Rent" ? "Annual Lease Rate" : "Asking Sale Price";
    box.innerHTML = `
      <div><span>${label}</span><strong>${formatNaira(selectedProperty.price)}</strong></div>
      <div><span>Inspection Fee</span><strong>₦0 (Complimentary)</strong></div>
    `;
  }
}

document.getElementById("propertyGrid").addEventListener("click", e => {
  const id = Number(e.target.dataset.book);
  if (!id) return;
  selectedProperty = appState.properties.find(p => p.id === id);
  if (!selectedProperty) return;

  const isShortLet = selectedProperty.type === "Short-Let";
  document.getElementById("drawerTitle").textContent = isShortLet
    ? "Book Short-Let Stay"
    : "Schedule Property Inspection";

  document.getElementById("selectedPropertyPreview").innerHTML = `
    <img src="${selectedProperty.image}" alt="" />
    <div>
      <strong>${selectedProperty.title}</strong>
      <div style="font-size:0.8rem;color:#475569">${selectedProperty.location}</div>
    </div>
  `;

  document.getElementById("shortLetFields").hidden = !isShortLet;
  document.getElementById("inspectionFields").hidden = isShortLet;
  updateCostBreakdown();
  document.getElementById("bookingDrawer").hidden = false;
});

document.getElementById("numNights").addEventListener("input", updateCostBreakdown);
document.getElementById("closeBookingBtn").onclick = () => (document.getElementById("bookingDrawer").hidden = true);

document.getElementById("bookingForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!selectedProperty) return;

  const client = document.getElementById("clientName").value.trim();
  const phone = document.getElementById("clientPhone").value.trim();
  const isShortLet = selectedProperty.type === "Short-Let";

  let details = "";
  let totalValue = selectedProperty.price;

  if (isShortLet) {
    const checkIn = document.getElementById("checkInDate").value || "Flexible Date";
    const nights = Math.max(1, Number(document.getElementById("numNights").value || 1));
    totalValue = selectedProperty.price * nights + 25000;
    details = `${nights} Night(s) · Check-in: ${checkIn}`;
  } else {
    const inspDate = document.getElementById("inspectionDate").value || "Next Available Slot";
    const tourType = document.getElementById("tourType").value;
    details = `${tourType} · Date: ${inspDate}`;
  }

  appState.leads.unshift({
    id: "HK-" + Math.floor(203 + Math.random() * 790),
    client,
    phone,
    propertyTitle: selectedProperty.title,
    type: selectedProperty.type,
    details,
    value: totalValue,
    status: "New Inquiry"
  });
  saveState();

  const waText =
`Hello HavenKeys Lagos, I would like to ${isShortLet ? "book a short-let stay" : "schedule an inspection"}:

Name: ${client}
Phone: ${phone}
Property: ${selectedProperty.title} (${selectedProperty.location})
Details: ${details}
${isShortLet ? "Estimated Total: " + formatNaira(totalValue) : "Listed Price: " + formatNaira(totalValue)}`;

  e.target.reset();
  document.getElementById("bookingDrawer").hidden = true;
  window.open(`https://wa.me/${VENDOR_WHATSAPP}?text=${encodeURIComponent(waText)}`, "_blank", "noopener");
});

/* =========================================
   3. AUTO-LOCKING AGENT / OWNER PORTAL
========================================= */
const ownerModal = document.getElementById("ownerModal");
const loginGate = document.getElementById("ownerLoginGate");
const workspace = document.getElementById("ownerWorkspace");

function lockAndCloseOwnerModal() {
  isOwnerUnlocked = false;
  workspace.hidden = true;
  loginGate.hidden = false;
  document.getElementById("pinError").textContent = "";
  document.getElementById("ownerPinInput").value = "";
  ownerModal.hidden = true;
}

document.getElementById("openOwnerModalBtn").onclick = () => {
  isOwnerUnlocked = false;
  loginGate.hidden = false;
  workspace.hidden = true;
  document.getElementById("pinError").textContent = "";
  document.getElementById("ownerPinInput").value = "";
  ownerModal.hidden = false;
};

document.getElementById("closeOwnerBtn").onclick = lockAndCloseOwnerModal;

ownerModal.addEventListener("click", e => {
  if (e.target === ownerModal) {
    lockAndCloseOwnerModal();
  }
});

document.getElementById("ownerPinForm").addEventListener("submit", e => {
  e.preventDefault();
  const entered = document.getElementById("ownerPinInput").value.trim();
  if (VALID_OWNER_PINS.includes(entered)) {
    isOwnerUnlocked = true;
    document.getElementById("pinError").textContent = "";
    e.target.reset();
    loginGate.hidden = true;
    workspace.hidden = false;
    renderOwnerDashboard();
  } else {
    document.getElementById("pinError").textContent = "Wrong PIN";
  }
});

document.getElementById("lockOwnerBtn").onclick = () => {
  isOwnerUnlocked = false;
  workspace.hidden = true;
  loginGate.hidden = false;
  document.getElementById("pinError").textContent = "";
};

document.getElementById("resetDemoBtn").onclick = () => {
  localStorage.removeItem(STORAGE_KEY);
  appState = structuredClone(DEFAULT_DATA);
  renderProperties();
  renderOwnerDashboard();
};

document.querySelectorAll(".owner-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".owner-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".owner-panel").forEach(p => (p.hidden = true));
    document.getElementById(`panel-${tab.dataset.otab}`).hidden = false;
  });
});

function renderOwnerDashboard() {
  if (!isOwnerUnlocked) return;

  const pipelineVal = appState.leads.reduce((sum, l) => sum + l.value, 0);
  const activeCount = appState.properties.filter(p => p.status === "Available").length;
  const closedCount = appState.properties.filter(p => p.status !== "Available").length;

  document.getElementById("statPipeline").textContent = formatNaira(pipelineVal);
  document.getElementById("statLeads").textContent = appState.leads.length;
  document.getElementById("statActive").textContent = activeCount;
  document.getElementById("statClosed").textContent = closedCount;

  const typeTotals = { "Short-Let": 0, "For Sale": 0, "Annual Rent": 0 };
  appState.properties.forEach(p => {
    typeTotals[p.type] = (typeTotals[p.type] || 0) + p.price;
  });
  const maxVal = Math.max(...Object.values(typeTotals), 1);

  document.getElementById("categoryBars").innerHTML = Object.entries(typeTotals).map(([type, amt]) => `
    <div class="bar-row">
      <div style="display:flex;justify-content:space-between">
        <span>${type}</span><strong>${formatNaira(amt)}</strong>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${(amt / maxVal) * 100}%"></div></div>
    </div>
  `).join("");

  const leadStatuses = ["New Inquiry", "Inspection Scheduled", "Stay Confirmed", "Closed"];
  document.getElementById("ownerLeadsList").innerHTML = appState.leads.map((l, idx) => `
    <div class="order-row">
      <div>
        <strong>${l.id} · ${l.client} (${l.phone})</strong>
        <div style="color:#475569;font-size:0.8rem">${l.propertyTitle} — ${l.details}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.3rem">
        <strong>${formatNaira(l.value)}</strong>
        <select class="status-select" data-lead-idx="${idx}">
          ${leadStatuses.map(st => `<option value="${st}" ${l.status === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </div>
    </div>
  `).join("");

  document.getElementById("ownerPropertyList").innerHTML = appState.properties.map(p => `
    <div class="manage-row">
      <div style="display:flex;align-items:center;gap:0.75rem">
        <img src="${p.image}" alt="" style="width:52px;height:52px;border-radius:8px;object-fit:cover" />
        <div>
          <strong>${p.title}</strong>
          <div style="font-size:0.8rem;color:#475569">${p.location} · ${p.type} · ${formatNaira(p.price)} (${p.status})</div>
        </div>
      </div>
      <div style="display:flex;gap:0.45rem">
        <button type="button" class="btn-secondary" style="padding:0.35rem 0.7rem;font-size:0.78rem" data-edit-prop="${p.id}">Edit</button>
        <button type="button" class="remove-item" data-del-prop="${p.id}">Delete</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("ownerLeadsList").addEventListener("change", e => {
  const select = e.target.closest(".status-select");
  if (!select) return;
  const idx = Number(select.dataset.leadIdx);
  if (appState.leads[idx]) {
    appState.leads[idx].status = select.value;
    saveState();
  }
});

/* =========================================
   4. ADD / EDIT PROPERTY & COMPRESS PHOTO
========================================= */
function compressImageFile(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.getElementById("propImageFile").addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  uploadedCompressedImage = await compressImageFile(file);
});

document.getElementById("propertyForm").addEventListener("submit", e => {
  e.preventDefault();
  const editId = Number(document.getElementById("editPropId").value);
  const title = document.getElementById("propTitle").value.trim();
  const location = document.getElementById("propLocation").value.trim();
  const type = document.getElementById("propType").value;
  const price = Number(document.getElementById("propPrice").value);
  const status = document.getElementById("propStatus").value;
  const specs = document.getElementById("propSpecs").value.trim();
  const urlInput = document.getElementById("propImageUrl").value.trim();

  const existing = editId ? appState.properties.find(p => p.id === editId) : null;
  const finalImage =
    uploadedCompressedImage ||
    urlInput ||
    existing?.image ||
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80";

  if (existing) {
    Object.assign(existing, { title, location, type, price, status, specs, image: finalImage });
  } else {
    appState.properties.unshift({
      id: Date.now(),
      title,
      location,
      type,
      price,
      status,
      specs,
      image: finalImage
    });
  }

  uploadedCompressedImage = "";
  document.getElementById("editPropId").value = "";
  document.getElementById("propFormTitle").textContent = "Add New Property Listing";
  document.getElementById("cancelEditBtn").hidden = true;
  e.target.reset();

  saveState();
  renderProperties();
  renderOwnerDashboard();
});

document.getElementById("ownerPropertyList").addEventListener("click", e => {
  const editId = Number(e.target.dataset.editProp);
  const delId = Number(e.target.dataset.delProp);

  if (editId) {
    const prop = appState.properties.find(p => p.id === editId);
    if (!prop) return;
    document.getElementById("editPropId").value = prop.id;
    document.getElementById("propTitle").value = prop.title;
    document.getElementById("propLocation").value = prop.location;
    document.getElementById("propType").value = prop.type;
    document.getElementById("propPrice").value = prop.price;
    document.getElementById("propStatus").value = prop.status;
    document.getElementById("propSpecs").value = prop.specs;
    document.getElementById("propImageUrl").value = prop.image.startsWith("http") ? prop.image : "";
    document.getElementById("propFormTitle").textContent = `Editing: ${prop.title}`;
    document.getElementById("cancelEditBtn").hidden = false;
  } else if (delId) {
    appState.properties = appState.properties.filter(p => p.id !== delId);
    saveState();
    renderProperties();
    renderOwnerDashboard();
  }
});

document.getElementById("cancelEditBtn").onclick = () => {
  document.getElementById("propertyForm").reset();
  document.getElementById("editPropId").value = "";
  document.getElementById("propFormTitle").textContent = "Add New Property Listing";
  document.getElementById("cancelEditBtn").hidden = true;
  uploadedCompressedImage = "";
};

// Initialize
renderProperties();
