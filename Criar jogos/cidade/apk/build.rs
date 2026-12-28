// Põe todos os arquivos do jogo dentro do programa.
use std::{env, fs, path::{Path, PathBuf}};

fn junta(raiz: &Path, pasta: &Path, lista: &mut Vec<PathBuf>) {
    let mut itens: Vec<_> = fs::read_dir(pasta).unwrap().map(|e| e.unwrap().path()).collect();
    itens.sort();
    for p in itens {
        if p.is_dir() {
            junta(raiz, &p, lista);
        } else {
            lista.push(p.strip_prefix(raiz).unwrap().to_path_buf());
        }
    }
}

fn main() {
    let raiz = PathBuf::from(env::var("JOGO").expect("defina JOGO com a pasta do jogo"));
    println!("cargo:rerun-if-env-changed=JOGO");
    println!("cargo:rerun-if-changed={}", raiz.display());
    let mut lista = vec![];
    junta(&raiz, &raiz, &mut lista);
    let mut txt = String::from("pub static ARQUIVOS: &[(&str, &[u8])] = &[\n");
    for a in &lista {
        let nome = a.to_str().unwrap().replace('\\', "/");
        txt += &format!("    ({:?}, include_bytes!({:?})),\n", nome, raiz.join(a));
    }
    txt += "];\n";
    fs::write(PathBuf::from(env::var("OUT_DIR").unwrap()).join("arquivos.rs"), txt).unwrap();
}
