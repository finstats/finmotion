//! Lists FinMotion's files for `lib.rs`: what `registry.json` names, and the registry itself.
use std::path::Path;

fn main() {
    let root = std::env::var("CARGO_MANIFEST_DIR").unwrap();
    let root = Path::new(&root);
    let mut files = vec![];
    for f in ["registry.json"] {
        files.push(f.to_string());
    }
    for dir in ["core", "parts", "components"] {
        walk(root, dir, &mut files);
    }
    files.sort();
    let list: String = files.iter().map(|f| format!("    ({f:?}, include_bytes!({:?})),\n", root.join(f).display().to_string())).collect();
    let out = Path::new(&std::env::var("OUT_DIR").unwrap()).join("files.rs");
    std::fs::write(out, format!("&[\n{list}]")).unwrap();
    for f in ["core", "parts", "components", "registry.json", "rust/build.rs"] {
        println!("cargo::rerun-if-changed={f}");
    }
}

fn walk(root: &Path, dir: &str, files: &mut Vec<String>) {
    for e in std::fs::read_dir(root.join(dir)).unwrap_or_else(|e| panic!("{dir}: {e}")).flatten() {
        let name = format!("{dir}/{}", e.file_name().to_string_lossy());
        if e.path().is_dir() { walk(root, &name, files) } else { files.push(name) }
    }
}
