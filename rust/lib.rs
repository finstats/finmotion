//! FinMotion's stylesheets, held in the binary of a server that serves them, and where its source is. No dependencies, and
//! nothing is run: FinMotion is TypeScript, which the app that wears it bundles with its own from `DIR`.

/// `registry.json` and every stylesheet it lists, by its path in the repository (`parts/drawer.css`), sorted by it.
pub static FILES: &[(&str, &[u8])] = include!(concat!(env!("OUT_DIR"), "/files.rs"));

/// Where FinMotion was when this was built: its source to bundle, and the stylesheets for a debug build to read again.
pub const DIR: &str = env!("CARGO_MANIFEST_DIR");

/// One file, by its path.
pub fn file(path: &str) -> Option<&'static [u8]> {
    FILES.binary_search_by_key(&path, |(p, _)| p).ok().map(|i| FILES[i].1)
}
