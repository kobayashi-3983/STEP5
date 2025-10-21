// ---------- 型定義 ----------
interface ChecklistItem {
  text: string;
  checked: boolean;
}

interface Task {
  id: string;
  title: string;
  dateStart: string;
  dateEnd: string;
  checklist: ChecklistItem[];
  status: string;
}

//-------DOM宣言-------
const searchInput = document.querySelector('.search-text') as HTMLInputElement;


//-------データを保存-------
const saveTasks = (tasks: Task[]): void => {
  localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
};

//------データを読み込む-------
const loadTasks = (): Task[] => {
  return JSON.parse(localStorage.getItem("kanbanTasks") || "[]");
};

let tasks: Task[] = loadTasks();

//タスクの描画
const renderBoard = (): void => {
  document.querySelectorAll(".column").forEach((col) => {
    const status = (col as HTMLElement).dataset.status!;
    col.querySelectorAll(".task").forEach((t) => t.remove());
    
    tasks
      .filter((t) => t.status === status)
      .forEach((task) => {
        const taskEl = document.createElement("div");
        taskEl.className = "task";
        taskEl.draggable = true;
        taskEl.dataset.id = task.id;
      
        // ---各カラムに編集と削除ボタンの追加---
        taskEl.innerHTML = `
          <div class="task-action">
            <button class="edit-task">✏️</button>
            <button class="delete-task">🗑️</button>
          </div>
          <h4>${task.title}</h4>
          <div class="dates">${task.dateStart} → ${task.dateEnd}</div>
          <div class="checklist">
            ${task.checklist
              .map(
                (c, i) => `
                  <label>
                    <input type="checkbox" data-id="${i}" ${c.checked ? "checked" : ""}>
                    <span>${c.text}</span>
                    <button class="del-check" data-id="${i}">×</button>
                  </label>`
              )
              .join("")}
            <button class="add-check-btn">+チェック項目追加</button>
          </div>
        `;
        col.appendChild(taskEl);
      
      //チェック項目追加
      taskEl.querySelector(".add-check-btn")!.addEventListener('click', ()=> {
        const text = prompt("チェック項目を追加");
        if(text) {
          task.checklist.push({text, checked : false});
          saveTasks(tasks);
        renderBoard();
        }
      });
      
      //チェック更新
      taskEl.querySelectorAll("input[type='checkbox']").forEach((cb) => {
        cb.addEventListener('change', (e) => {
          const idx = Number((e.target as HTMLInputElement).dataset.id);
          task.checklist[idx].checked = (e.target as HTMLInputElement).checked;
          saveTasks(tasks);
          
          
        });
      });
      
      //チェック項目削除
      taskEl.querySelectorAll(".del-check").forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const idx = Number((e.target as HTMLElement).dataset.id);
          task.checklist.splice(idx,1);
          saveTasks(tasks);
         renderBoard();
        });
      });
      
      //チェック項目編集
      taskEl.querySelectorAll(".checklist span").forEach((span, i) => {
  span.addEventListener('dblclick', () => {
    const newText = prompt("項目を編集：", task.checklist[i].text);
    if (newText !== null) {
      task.checklist[i].text = newText;
      saveTasks(tasks);
      renderBoard();
    }
  });
});
      
      
      //タスク編集
      taskEl.querySelector(".edit-task")!.addEventListener('click', ()=> {
        const newTitle = prompt("タイトルを編集：", task.title);
        if(newTitle === null) return;
        const newStart = prompt("開始日：", task.dateStart) || "";
        const newEnd = prompt("終了日：", task.dateEnd) || "";
        task.title = newTitle;
        task.dateStart = newStart;
        task.dateEnd = newEnd;
        saveTasks(tasks);
        renderBoard();
      });
      
      //タスク削除
      taskEl.querySelector(".delete-task")!.addEventListener('click', ()=> {
        if(confirm("このタスクを削除をしますか？")) {
          tasks = tasks.filter((t) => t.id !== task.id);
          saveTasks(tasks);
          renderBoard();
        }
      });
      col.insertBefore(taskEl, col.querySelector(".add-task-btn"));
      });
  });
  enableDragAndDrop();
};

//-----タスク追加機能-----
document.querySelectorAll(".add-task-btn").forEach((btn) => {
  btn.addEventListener('click', () => {
    const status = (btn.parentElement as HTMLElement).dataset.status!;
    const title = prompt("タスク名を入力：");
    if (!title) return;
    const dateStart = prompt("開始日　(例: 2025/10/15)") || "";
    const dateEnd = prompt("終了日　(例: 2025/10/20)") || "";
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      dateStart,
      dateEnd,
      checklist: [],
      status,
    };
    
    tasks.push(newTask);
    saveTasks(tasks);
    renderBoard();
  });
});

//-----ドラッグ＆ドロップ機能------
const enableDragAndDrop = (): void =>  {
  let dragged: HTMLElement | null = null;
  const taskEls = document.querySelectorAll(".task");
  const columns = document.querySelectorAll(".column");
  
  // ---タスクをドラッグできるようにする---
  taskEls.forEach((task) => {
    task.addEventListener('dragstart', () => (dragged = task as HTMLElement));
    task.addEventListener('dragend', () => (dragged = null));
  });

  // --- 各カラムにドロップを許可する ---
  columns.forEach((col) => {
    col.addEventListener('dragover', (e) => e.preventDefault());
    col.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!dragged) return;

      const id = dragged.dataset.id!;
      const task = tasks.find((t) => t.id === id);
      if (!task) return;

      const newStatus = (col as HTMLElement).dataset.status!;
      task.status = newStatus;
      saveTasks(tasks);
      renderBoard();
    });
  });
};
// --- 検索機能 ---
searchInput.addEventListener('input', (e) => {
  const keyword = (e.target as HTMLInputElement).value.toLowerCase();
  document.querySelectorAll(".task").forEach((task) => {
    const text = task.textContent?.toLowerCase() || "";
    task.style.display = text.includes(keyword) ?"" : "none";
  });
});


renderBoard();