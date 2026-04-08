import React, { useState } from "react";
import yaml from "js-yaml";
import EditorMonaco from "@monaco-editor/react";
import { saveYaml } from "../services/api";

/* ================= ENUMS ================= */
const JAVA_TYPES = ["String", "Integer", "Long", "Double", "Boolean", "Date", "LocalDate"];

const REL_TYPES = ["ONE_TO_ONE", "ONE_TO_MANY", "MANY_TO_ONE"];
const CASCADE_TYPES = [
  "ALL",
  "DETACH",
  "PERSIST",
  "REFRESH",
  "REMOVE",
  "MERGE",
  "NULL",
];

const REPO_TYPES = ["QUERY", "EXISTS", "COUNT", "AGGREGATION"];
const SERVICE_TYPES = [
  "READ",
  "WRITE",
  "WORKFLOW",
  "VALIDATION",
  "IMPORT",
  "EXPORT",
];
const COMPLEXITY = ["LOW", "MEDIUM", "HIGH"];
const HTTP_METHODS = ["GET", "POST", "PUT", "DELETE"];

/* ================= MAIN ================= */
export default function Editor({ data, setData, currentFolder, currentFile }) {
  const [mode, setMode] = useState("form");
  const [rawYaml, setRawYaml] = useState("");

  if (!data) return <div>Select a file</div>;

  const save = async () => {
    const yml = yaml.dump(data, { indent: 2 });
    await saveYaml(currentFolder, currentFile, yml);
    alert("Saved!");
  };

  const toRaw = () => {
    setRawYaml(yaml.dump(data));
    setMode("raw");
  };

  const toForm = () => {
    try {
      setData(yaml.load(rawYaml));
      setMode("form");
    } catch {
      alert("Invalid YAML");
    }
  };

  if (mode === "raw") {
    return (
      <div className="h-full flex flex-col">
        <div className="flex gap-2 mb-2">
          <button onClick={toForm} className="bg-blue-500 px-3 py-1 rounded">
            Form
          </button>
          <button onClick={save} className="bg-green-500 px-3 py-1 rounded">
            Save
          </button>
        </div>

        <EditorMonaco
          height="80vh"
          defaultLanguage="yaml"
          value={rawYaml}
          onChange={(v) => setRawYaml(v)}
          theme="vs-dark"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button onClick={toRaw} className="bg-gray-600 px-3 py-1 rounded">
          Raw
        </button>
        <button onClick={save} className="bg-green-600 px-3 py-1 rounded">
          Save
        </button>
      </div>

      <FieldsEditor data={data} setData={setData} />
      <RelationsEditor data={data} setData={setData} />
      <OperationsEditor data={data} setData={setData} />
    </div>
  );
}

/* ================= FIELDS ================= */
function FieldsEditor({ data, setData }) {
  const fields = data.domain?.fields || [];

  const update = (i, key, value) => {
    const d = structuredClone(data);
    d.domain.fields[i][key] = value;
    setData(d);
  };

  return (
    <Section title="Fields">
      <GridHeader cols={3} labels={["Field Name", "Type", ""]} />

      {fields.map((f, i) => (
        <div key={i} className="grid grid-cols-3 gap-2 mb-2">
          <input
            value={f.name}
            onChange={(e) => update(i, "name", e.target.value)}
          />

          <select
            value={f.type}
            onChange={(e) => update(i, "type", e.target.value)}
          >
            {JAVA_TYPES.map((t) => (
              <option key={t} className="bg-slate-800 text-white">
                {t}
              </option>
            ))}
          </select>

          <DeleteBtn
            onClick={() => {
              const d = structuredClone(data);
              d.domain.fields.splice(i, 1);
              setData(d);
            }}
          />
        </div>
      ))}

      <AddBtn
        onClick={() => {
          const d = structuredClone(data);
          d.domain.fields.push({ name: "", type: "String" });
          setData(d);
        }}
      />
    </Section>
  );
}

/* ================= RELATIONS ================= */
function RelationsEditor({ data, setData }) {
  const relations = data.domain?.relations || [];

  const update = (i, key, value) => {
    const d = structuredClone(data);
    d.domain.relations[i][key] = value;
    setData(d);
  };

  return (
    <Section title="Relations">
      <GridHeader
        cols={6}
        labels={["Type", "Name", "Target", "Cascade", "Orphan", ""]}
      />

      {relations.map((r, i) => (
        <div key={i} className="grid grid-cols-6 gap-2 mb-2">
          <select
            value={r.type}
            onChange={(e) => update(i, "type", e.target.value)}
          >
            {REL_TYPES.map((t) => (
              <option key={t} className="bg-slate-800 text-white">
                {t}
              </option>
            ))}
          </select>

          <input
            value={r.name}
            onChange={(e) => update(i, "name", e.target.value)}
          />
          <input
            value={r.target}
            onChange={(e) => update(i, "target", e.target.value)}
          />

          <select
            value={r.cascadeType}
            onChange={(e) => update(i, "cascadeType", e.target.value)}
          >
            {CASCADE_TYPES.map((c) => (
              <option key={c} className="bg-slate-800 text-white">
                {c}
              </option>
            ))}
          </select>

          <select
            className="bg-slate-800 text-white"
            value={r.orphanRemoval ? "true" : "false"}
            onChange={(e) =>
              update(i, "orphanRemoval", e.target.value === "true")
            }
          >
            <option value="true">true</option>
            <option value="false">false</option>
          </select>

          <DeleteBtn
            onClick={() => {
              const d = structuredClone(data);
              d.domain.relations.splice(i, 1);
              setData(d);
            }}
          />
        </div>
      ))}

      <AddBtn
        onClick={() => {
          const d = structuredClone(data);
          d.domain.relations.push({
            type: "MANY_TO_ONE",
            name: "",
            target: "",
            cascadeType: "NULL",
            orphanRemoval: false,
          });
          setData(d);
        }}
      />
    </Section>
  );
}

/* ================= OPERATIONS ================= */
function OperationsEditor({ data, setData }) {
  const ops = data.operations || [];

  const updateOp = (index, key, value) => {
    const d = structuredClone(data);
    d.operations[index][key] = value;
    setData(d);
  };

  const removeOp = (index) => {
    const d = structuredClone(data);
    d.operations.splice(index, 1);
    setData(d);
  };

  const addOp = (layer) => {
    const d = structuredClone(data);

    if (!d.operations) {
      d.operations = [];
    }

    const base = { layer, methodName: "", output: "" };

    if (layer === "REPOSITORY") {
      Object.assign(base, {
        type: "QUERY",
        description: "",
        className: "",
        tags: [],
        inputs: [],
      });
    }

    if (layer === "SERVICE") {
      Object.assign(base, {
        type: "READ",
        description: "",
        className: "",
        steps: [],
        keyDependencies: [],
        tags: [],
        complexity: "LOW",
        inputs: [],
      });
    }

    if (layer === "CONTROLLER") {
      Object.assign(base, {
        description: "",
        useCase: "",
        className: "",
        serviceMethod: "",
        tags: [],
        method: "GET",
        endpoint: "",
        inputs: [],
      });
    }

    d.operations.push(base);
    setData(d);
  };

  return (
    <Section title="Operations">
      {["REPOSITORY", "SERVICE", "CONTROLLER"].map((layer) => (
        <div key={layer} className="mt-6">
          <h3 className="text-lg font-bold mb-3">{layer}</h3>

          {ops.map(
            (op, i) =>
              op.layer === layer && (
                <OperationCard
                  key={i}
                  op={op}
                  index={i}
                  updateOp={updateOp}
                  removeOp={removeOp}
                />
              ),
          )}

          <AddBtn onClick={() => addOp(layer)} label={`+ Add ${layer}`} />
        </div>
      ))}
    </Section>
  );
}

function OperationCard({ op, index, updateOp, removeOp }) {
  return (
    <div className="bg-slate-700 p-4 rounded mb-4 space-y-3">
      {/* COMMON */}
      <Input
        label="Method Name"
        value={op.methodName}
        onChange={(v) => updateOp(index, "methodName", v)}
      />

      {/* ================= REPOSITORY ================= */}
      {op.layer === "REPOSITORY" && (
        <>
          <Select
            label="Type"
            value={op.type}
            options={REPO_TYPES}
            onChange={(v) => updateOp(index, "type", v)}
          />

          <Input
            label="Description"
            value={op.description}
            onChange={(v) => updateOp(index, "description", v)}
          />

          <Input
            label="Class Name"
            value={op.className}
            onChange={(v) => updateOp(index, "className", v)}
          />

          <ListEditor
            label="Tags"
            list={op.tags || []}
            onChange={(v) => updateOp(index, "tags", v)}
          />

          <InputsEditor
            inputs={op.inputs || []}
            onChange={(v) => updateOp(index, "inputs", v)}
          />

          <Input
            label="Output"
            value={op.output}
            onChange={(v) => updateOp(index, "output", v)}
          />
        </>
      )}

      {/* ================= SERVICE ================= */}
      {op.layer === "SERVICE" && (
        <>
          <Select
            label="Type"
            value={op.type}
            options={SERVICE_TYPES}
            onChange={(v) => updateOp(index, "type", v)}
          />

          <Select
            label="Complexity"
            value={op.complexity}
            options={COMPLEXITY}
            onChange={(v) => updateOp(index, "complexity", v)}
          />

          <Input
            label="Description"
            value={op.description}
            onChange={(v) => updateOp(index, "description", v)}
          />

          <Input
            label="Class Name"
            value={op.className}
            onChange={(v) => updateOp(index, "className", v)}
          />

          <ListEditor
            label="Steps"
            list={op.steps || []}
            onChange={(v) => updateOp(index, "steps", v)}
          />

          <ListEditor
            label="Key Dependencies"
            list={op.keyDependencies || []}
            onChange={(v) => updateOp(index, "keyDependencies", v)}
          />

          <ListEditor
            label="Tags"
            list={op.tags || []}
            onChange={(v) => updateOp(index, "tags", v)}
          />

          <InputsEditor
            inputs={op.inputs || []}
            onChange={(v) => updateOp(index, "inputs", v)}
          />

          <Input
            label="Output"
            value={op.output}
            onChange={(v) => updateOp(index, "output", v)}
          />
        </>
      )}

      {/* ================= CONTROLLER ================= */}
      {op.layer === "CONTROLLER" && (
        <>
          <Input
            label="Description"
            value={op.description}
            onChange={(v) => updateOp(index, "description", v)}
          />

          <Input
            label="Use Case"
            value={op.useCase}
            onChange={(v) => updateOp(index, "useCase", v)}
          />

          <Input
            label="Class Name"
            value={op.className}
            onChange={(v) => updateOp(index, "className", v)}
          />

          <Input
            label="Service Method"
            value={op.serviceMethod}
            onChange={(v) => updateOp(index, "serviceMethod", v)}
          />

          <ListEditor
            label="Tags"
            list={op.tags || []}
            onChange={(v) => updateOp(index, "tags", v)}
          />

          <Select
            label="HTTP Method"
            value={op.method}
            options={HTTP_METHODS}
            onChange={(v) => updateOp(index, "method", v)}
          />

          <Input
            label="Endpoint"
            value={op.endpoint}
            onChange={(v) => updateOp(index, "endpoint", v)}
          />

          <InputsEditor
            inputs={op.inputs || []}
            onChange={(v) => updateOp(index, "inputs", v)}
          />

          <Input
            label="Output"
            value={op.output}
            onChange={(v) => updateOp(index, "output", v)}
          />
        </>
      )}

      <DeleteBtn onClick={() => removeOp(index)} />
    </div>
  );
}

/* ================= UI HELPERS ================= */
function Section({ title, children }) {
  return (
    <div className="bg-slate-800 p-4 rounded-xl">
      <h2 className="text-lg mb-3">{title}</h2>
      {children}
    </div>
  );
}

function GridHeader({ cols, labels }) {
  return (
    <div className={`grid grid-cols-${cols} text-sm text-gray-400 mb-2`}>
      {labels.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

function AddBtn({ onClick, label = "+ Add" }) {
  return (
    <button onClick={onClick} className="bg-blue-500 px-3 py-1 rounded mt-2">
      {label}
    </button>
  );
}

function DeleteBtn({ onClick }) {
  return (
    <button onClick={onClick} className="bg-red-500 px-2 rounded">
      X
    </button>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <div>
      <label className="text-sm">{label}</label>
      <select
        className="w-full p-2 bg-slate-800 text-white rounded"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o} value={o} className="bg-slate-800 text-white">
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

function ListEditor({ label, list, onChange }) {
  const update = (i, val) => {
    const newList = [...list];
    newList[i] = val;
    onChange(newList);
  };

  const add = () => onChange([...list, ""]);
  const remove = (i) => onChange(list.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="text-sm">{label}</label>

      {list.map((item, i) => (
        <div key={i} className="flex gap-2 mb-1">
          <input
            className="flex-1 bg-slate-800 p-1"
            value={item}
            onChange={(e) => update(i, e.target.value)}
          />
          <DeleteBtn onClick={() => remove(i)} />
        </div>
      ))}

      <AddBtn onClick={add} label={`+ Add ${label}`} />
    </div>
  );
}

function InputsEditor({ inputs, onChange }) {
  const update = (i, key, value) => {
    const newInputs = [...inputs];
    newInputs[i][key] = value;
    onChange(newInputs);
  };

  const add = () => onChange([...inputs, { name: "", type: "" }]);
  const remove = (i) => onChange(inputs.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="text-sm">Inputs</label>

      {inputs.map((inp, i) => (
        <div key={i} className="grid grid-cols-3 gap-2 mb-1">
          <input
            placeholder="Name"
            value={inp.name}
            onChange={(e) => update(i, "name", e.target.value)}
          />
          <input
            placeholder="Type"
            value={inp.type}
            onChange={(e) => update(i, "type", e.target.value)}
          />
          <DeleteBtn onClick={() => remove(i)} />
        </div>
      ))}

      <AddBtn onClick={add} label="+ Add Input" />
    </div>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="text-sm">{label}</label>
      <input
        className="w-full p-2 bg-slate-800 text-white rounded"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
