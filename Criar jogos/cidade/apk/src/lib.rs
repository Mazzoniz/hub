//! Parte nativa do aplicativo: guarda os arquivos do jogo, entrega cada um para a tela e salva o progresso.
use std::{fs, io, path::Path};

include!(concat!(env!("OUT_DIR"), "/arquivos.rs"));

/// Arquivo do jogo pelo caminho pedido. Só existe o que foi embutido, então não há como sair da pasta.
pub fn arquivo(caminho: &str) -> Option<&'static [u8]> {
    let nome = caminho.split(['?', '#']).next().unwrap_or("").trim_start_matches('/');
    let nome = if nome.is_empty() { "index.html" } else { nome };
    ARQUIVOS.binary_search_by(|(n, _)| (*n).cmp(nome)).ok().map(|i| ARQUIVOS[i].1).or_else(|| ARQUIVOS.iter().find(|(n, _)| *n == nome).map(|(_, b)| *b))
}

pub fn tipo(caminho: &str) -> &'static str {
    let nome = caminho.split(['?', '#']).next().unwrap_or("");
    match nome.rsplit('.').next().unwrap_or("") {
        "js" => "text/javascript",
        "css" => "text/css",
        "webp" => "image/webp",
        "mp3" => "audio/mpeg",
        "woff2" => "font/woff2",
        "bin" => "application/octet-stream",
        _ => "text/html",
    }
}

const SALVO: &str = "progresso.json";

/// Grava num arquivo novo e só depois troca, para uma queda de energia não estragar o progresso.
pub fn guarda(pasta: &Path, texto: &str) -> io::Result<()> {
    let novo = pasta.join("progresso.novo");
    fs::write(&novo, texto)?;
    fs::rename(&novo, pasta.join(SALVO))
}

pub fn le(pasta: &Path) -> String {
    fs::read_to_string(pasta.join(SALVO)).unwrap_or_default()
}

#[cfg(any(target_os = "android", feature = "ponte"))]
mod android;

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn entrega_os_arquivos() {
        assert!(arquivo("/").unwrap().starts_with(b"<!DOCTYPE html>"));
        assert_eq!(arquivo("/jogo.js?v=1"), arquivo("jogo.js"));
        assert!(arquivo("/m3d/gume.bin").unwrap().len() > 1000);
        assert!(arquivo("/../jogo.js").is_none());
        assert!(arquivo("/nada.js").is_none());
        assert_eq!(tipo("/jogo.js"), "text/javascript");
        assert_eq!(tipo("/"), "text/html");
    }

    #[test]
    fn todo_arquivo_abre_pelo_nome() {
        for (n, b) in ARQUIVOS {
            assert_eq!(arquivo(n), Some(*b), "{n}");
        }
    }

    #[test]
    fn salva_e_le() {
        let p = std::env::temp_dir().join(format!("cidade-{}", std::process::id()));
        fs::create_dir_all(&p).unwrap();
        assert_eq!(le(&p), "");
        guarda(&p, "{\"moedas\":61}").unwrap();
        guarda(&p, "{\"moedas\":62,\"nome\":\"ção\"}").unwrap();
        assert_eq!(le(&p), "{\"moedas\":62,\"nome\":\"ção\"}");
        fs::remove_dir_all(&p).unwrap();
    }
}
