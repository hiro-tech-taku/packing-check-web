const storageKey = "packing-check-web-state";

const state = {
  checklists: [],
  selectedChecklistId: null
};

const elements = {
  checklistList: document.querySelector("#checklist-list"),
  addListButton: document.querySelector("#add-list-button"),
  addListForm: document.querySelector("#add-list-form"),
  cancelListButton: document.querySelector("#cancel-list-button"),
  listNameInput: document.querySelector("#list-name-input"),
  detailView: document.querySelector("#detail-view"),
  emptyState: document.querySelector("#empty-state"),
  detailTitle: document.querySelector("#detail-title"),
  detailProgress: document.querySelector("#detail-progress"),
  addItemForm: document.querySelector("#add-item-form"),
  itemNameInput: document.querySelector("#item-name-input"),
  itemList: document.querySelector("#item-list"),
  resetItemsButton: document.querySelector("#reset-items-button"),
  deleteListButton: document.querySelector("#delete-list-button"),
  checklistTemplate: document.querySelector("#checklist-template"),
  itemTemplate: document.querySelector("#item-template")
};

init();

function init() {
  loadState();
  bindEvents();

  if (state.checklists.length === 0) {
    seedSampleData();
  }

  if (!state.selectedChecklistId && state.checklists[0]) {
    state.selectedChecklistId = state.checklists[0].id;
  }

  render();
}

function bindEvents() {
  elements.addListButton.addEventListener("click", () => {
    elements.addListForm.classList.remove("hidden");
    elements.listNameInput.focus();
  });

  elements.cancelListButton.addEventListener("click", () => {
    elements.addListForm.reset();
    elements.addListForm.classList.add("hidden");
  });

  elements.addListForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = elements.listNameInput.value.trim();
    if (!name) {
      return;
    }

    const checklist = {
      id: crypto.randomUUID(),
      name,
      items: []
    };

    state.checklists.push(checklist);
    state.selectedChecklistId = checklist.id;
    saveState();
    render();
    elements.addListForm.reset();
    elements.addListForm.classList.add("hidden");
  });

  elements.addItemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const itemName = elements.itemNameInput.value.trim();
    const checklist = getSelectedChecklist();

    if (!checklist || !itemName) {
      return;
    }

    checklist.items.push({
      id: crypto.randomUUID(),
      name: itemName,
      isChecked: false
    });

    saveState();
    renderDetail();
    renderChecklistList();
    elements.addItemForm.reset();
    elements.itemNameInput.focus();
  });

  elements.resetItemsButton.addEventListener("click", () => {
    const checklist = getSelectedChecklist();
    if (!checklist) {
      return;
    }

    checklist.items.forEach((item) => {
      item.isChecked = false;
    });

    saveState();
    renderDetail();
    renderChecklistList();
  });

  elements.deleteListButton.addEventListener("click", () => {
    const checklist = getSelectedChecklist();
    if (!checklist) {
      return;
    }

    state.checklists = state.checklists.filter((entry) => entry.id !== checklist.id);
    state.selectedChecklistId = state.checklists[0]?.id ?? null;
    saveState();
    render();
  });
}

function render() {
  renderChecklistList();
  renderDetail();
}

function renderChecklistList() {
  elements.checklistList.innerHTML = "";

  state.checklists.forEach((checklist) => {
    const fragment = elements.checklistTemplate.content.cloneNode(true);
    const button = fragment.querySelector(".checklist-card");
    const name = fragment.querySelector(".checklist-name");
    const count = fragment.querySelector(".checklist-count");
    const checked = checklist.items.filter((item) => item.isChecked).length;

    name.textContent = checklist.name;
    count.textContent = `${checked}/${checklist.items.length}`;

    if (checklist.id === state.selectedChecklistId) {
      button.classList.add("is-active");
    }

    button.addEventListener("click", () => {
      state.selectedChecklistId = checklist.id;
      saveState();
      render();
    });

    elements.checklistList.appendChild(fragment);
  });
}

function renderDetail() {
  const checklist = getSelectedChecklist();

  if (!checklist) {
    elements.emptyState.classList.remove("hidden");
    elements.detailView.classList.add("hidden");
    return;
  }

  elements.emptyState.classList.add("hidden");
  elements.detailView.classList.remove("hidden");
  elements.detailTitle.textContent = checklist.name;

  const checkedCount = checklist.items.filter((item) => item.isChecked).length;
  elements.detailProgress.textContent = `${checkedCount} / ${checklist.items.length} \u5b8c\u4e86`;
  elements.itemList.innerHTML = "";

  checklist.items.forEach((item) => {
    const fragment = elements.itemTemplate.content.cloneNode(true);
    const row = fragment.querySelector(".item-row");
    const toggleButton = fragment.querySelector(".item-toggle");
    const name = fragment.querySelector(".item-name");
    const deleteButton = fragment.querySelector(".item-delete");

    name.textContent = item.name;

    if (item.isChecked) {
      row.classList.add("is-checked");
    }

    toggleButton.addEventListener("click", () => {
      item.isChecked = !item.isChecked;
      saveState();
      render();
    });

    deleteButton.addEventListener("click", () => {
      checklist.items = checklist.items.filter((entry) => entry.id !== item.id);
      saveState();
      render();
    });

    elements.itemList.appendChild(fragment);
  });
}

function getSelectedChecklist() {
  return state.checklists.find((checklist) => checklist.id === state.selectedChecklistId) ?? null;
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    state.checklists = Array.isArray(parsed.checklists) ? parsed.checklists : [];
    state.selectedChecklistId = parsed.selectedChecklistId ?? null;
  } catch {
    state.checklists = [];
    state.selectedChecklistId = null;
  }
}

function seedSampleData() {
  state.checklists = [
    {
      id: crypto.randomUUID(),
      name: "\u65c5\u884c\u7528",
      items: [
        { id: crypto.randomUUID(), name: "\u8ca1\u5e03", isChecked: false },
        { id: crypto.randomUUID(), name: "\u5145\u96fb\u5668", isChecked: false },
        { id: crypto.randomUUID(), name: "\u7740\u66ff\u3048", isChecked: false }
      ]
    },
    {
      id: crypto.randomUUID(),
      name: "\u901a\u52e4\u7528",
      items: [
        { id: crypto.randomUUID(), name: "\u793e\u54e1\u8a3c", isChecked: false },
        { id: crypto.randomUUID(), name: "\u30a4\u30e4\u30db\u30f3", isChecked: true }
      ]
    }
  ];
  state.selectedChecklistId = state.checklists[0].id;
  saveState();
}
