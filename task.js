const h = React.createElement;

function App() {
    const maxq = 5;
    const STORAGE_KEY = "taskManagerBox";

    const columns = [
        { key: "todo", label: "To Do", color: "#c26a1b" },
        { key: "inProgress", label: "In Progress", color: "#2563a8" },
        { key: "done", label: "Done", color: "#2e7d4f" }
    ];

    const loadBox = () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const data = JSON.parse(saved);
                return { ...data, tasks: data.tasks.map(t => ({ ...t, isEditing: false })) };
            }
        } catch (e) {
            console.error("Could not load tasks:", e);
        }
        return { quantity: 0, max: maxq, tasks: [] };
    };

    const [box, setBox] = React.useState(loadBox);
    const [title, setTitle] = React.useState("");
    const [desc, setDesc] = React.useState("");
    const [newTitle, setNewTitle] = React.useState("");

    React.useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(box));
        } catch (e) {
            console.error("Could not save tasks:", e);
        }
    }, [box]);

    const updateTasks = fn => setBox({ ...box, tasks: box.tasks.map(fn) });
    const countIn = key => box.tasks.filter(t => t.state === key).length;

    const createTask = () => {
        if (title === "") return;
        const newTask = { title: title, description: desc, state: "todo" };
        setBox({ ...box, quantity: box.quantity + 1, tasks: [...box.tasks, newTask] });
        setTitle("");
        setDesc("");
    };

    const deleteTask = index =>
        setBox({ ...box, quantity: box.quantity - 1, tasks: box.tasks.filter((t, i) => i !== index) });

    const switchState = (index, newState) =>
        updateTasks((t, i) => i === index ? { ...t, state: newState, isEditing: false } : t);

    const startEdit = index => {
        setNewTitle(box.tasks[index].title);
        updateTasks((t, i) => ({ ...t, isEditing: i === index }));
    };

    const cancelEdit = index =>
        updateTasks((t, i) => i === index ? { ...t, isEditing: false } : t);

    const applyChanges = index => {
        if (newTitle === "") return;
        updateTasks((t, i) => i === index ? { ...t, title: newTitle, isEditing: false } : t);
    };

    // One task card (used inside every column)
    const renderCard = (t, i) =>
        h("article", { className: "taskcard", key: i },
            h("h3", null, t.title),
            t.description ? h("p", null, t.description) : null,

            h("select", { value: t.state, onChange: evt => switchState(i, evt.target.value) },
                columns.map(c => h("option", { key: c.key, value: c.key }, c.label))
            ),

            t.isEditing
                ? h("div", { className: "edit" },
                    h("input", { type: "text", value: newTitle, onChange: evt => setNewTitle(evt.target.value) }),
                    h("div", { className: "actions" },
                        h("button", { onClick: () => cancelEdit(i) }, "Cancel"),
                        h("button", { className: "primary", onClick: () => applyChanges(i) }, "Save title")
                    )
                )
                : null,

            h("div", { className: "actions" },
                h("button", { onClick: () => startEdit(i) }, "Edit title"),
                h("button", { className: "danger", onClick: () => deleteTask(i) }, "Delete")
            )
        );

    // One column (To Do / In Progress / Done)
    const renderColumn = col =>
        h("section", { className: "column", key: col.key, style: { "--c": col.color } },
            h("header", null,
                h("h2", null, col.label),
                h("span", { className: "badge" }, countIn(col.key))
            ),
            countIn(col.key) === 0 ? h("p", { className: "empty" }, "No tasks here") : null,
            box.tasks.map((t, i) => t.state === col.key ? renderCard(t, i) : null)
        );

    return h("div", { className: "app" },
        h("div", { className: "top" },
            h("h1", null, "Task Manager"),
            h("span", { className: "total" }, box.quantity + " tasks")
        ),

        h("div", { className: "form" },
            h("label", { className: "field" }, "Task name",
                h("input", { type: "text", value: title, onChange: evt => setTitle(evt.target.value) })
            ),
            h("label", { className: "field" }, "Description",
                h("textarea", { value: desc, onChange: evt => setDesc(evt.target.value) })
            ),
            h("button", { className: "primary", onClick: createTask}, "Create task")
        ),

        h("div", { className: "board" }, columns.map(renderColumn))
    );
}

ReactDOM.createRoot(document.getElementById("display")).render(h(App));
