//! Lists FinMotion's files for `lib.rs`: the stylesheets, in their folders, and the registry that gives their order.
use std::path::Path;

const DIRS: [&str; 3] = ["lib", "parts", "components"];

fn main() {
    let root = std::env::var("CARGO_MANIFEST_DIR").unwrap();
    let root = Path::new(&root);
    let mut files = vec!["registry.json".to_string()];
    for dir in DIRS {
        walk(root, dir, &mut files);
    }
    files.sort();
    let list: String = files.iter().map(|f| format!("    ({f:?}, include_bytes!({:?})),\n", root.join(f).display().to_string())).collect();
    let out = Path::new(&std::env::var("OUT_DIR").unwrap()).join("files.rs");
    std::fs::write(out, format!("&[\n{list}]")).unwrap();
    for f in DIRS.iter().chain(&["registry.json", "rust/build.rs"]) {
        println!("cargo::rerun-if-changed={f}");
    }
}

fn walk(root: &Path, dir: &str, files: &mut Vec<String>) {
    for e in std::fs::read_dir(root.join(dir)).unwrap_or_else(|e| panic!("{dir}: {e}")).flatten() {
        let name = format!("{dir}/{}", e.file_name().to_string_lossy());
        if e.path().is_dir() {
            walk(root, &name, files);
        } else if name.ends_with(".css") {
            files.push(name);
        }
    }
}
