//! Ponte com o Android. As funções são chamadas por `java/br/cidadedalua/Jogo.java`.
//! A tabela do JNI é fixa desde 1997; aqui ficam só as posições usadas.
use std::{ffi::c_void, path::Path, ptr};

type Env = *mut *const [*const c_void; 235];
type Obj = *mut c_void;

const TAMANHO_ARRAY: usize = 171;
const NOVO_BYTES: usize = 176;
const LE_BYTES: usize = 200;
const POE_BYTES: usize = 208;

macro_rules! chama {
    ($env:expr, $pos:expr, fn($($t:ty),*) $(-> $r:ty)?, $($a:expr),*) => {{
        let f: unsafe extern "system" fn(Env, $($t),*) $(-> $r)? = std::mem::transmute((**$env)[$pos]);
        f($env, $($a),*)
    }};
}

unsafe fn texto(env: Env, bytes: Obj) -> String {
    if bytes.is_null() {
        return String::new();
    }
    let n = chama!(env, TAMANHO_ARRAY, fn(Obj) -> i32, bytes);
    let mut v = vec![0u8; n.max(0) as usize];
    chama!(env, LE_BYTES, fn(Obj, i32, i32, *mut u8), bytes, 0, n, v.as_mut_ptr());
    String::from_utf8_lossy(&v).into_owned()
}

unsafe fn devolve(env: Env, b: &[u8]) -> Obj {
    let a = chama!(env, NOVO_BYTES, fn(i32) -> Obj, b.len() as i32);
    if !a.is_null() {
        chama!(env, POE_BYTES, fn(Obj, i32, i32, *const u8), a, 0, b.len() as i32, b.as_ptr());
    }
    a
}

#[no_mangle]
pub unsafe extern "system" fn Java_br_cidadedalua_Jogo_arquivo(env: Env, _c: Obj, caminho: Obj) -> Obj {
    match crate::arquivo(&texto(env, caminho)) {
        Some(b) => devolve(env, b),
        None => ptr::null_mut(),
    }
}

#[no_mangle]
pub unsafe extern "system" fn Java_br_cidadedalua_Jogo_tipo(env: Env, _c: Obj, caminho: Obj) -> Obj {
    devolve(env, crate::tipo(&texto(env, caminho)).as_bytes())
}

#[no_mangle]
pub unsafe extern "system" fn Java_br_cidadedalua_Jogo_guarda(env: Env, _c: Obj, pasta: Obj, dados: Obj) -> u8 {
    crate::guarda(Path::new(&texto(env, pasta)), &texto(env, dados)).is_ok() as u8
}

#[no_mangle]
pub unsafe extern "system" fn Java_br_cidadedalua_Jogo_le(env: Env, _c: Obj, pasta: Obj) -> Obj {
    devolve(env, crate::le(Path::new(&texto(env, pasta))).as_bytes())
}

// A biblioteca padrão pede estas funções só para mostrar o caminho de um erro. Aqui um erro encerra na hora.
#[cfg(target_os = "android")]
macro_rules! vazias { ($($n:ident)*) => { $(#[no_mangle] pub extern "C" fn $n() -> usize { 0 })* }; }
#[cfg(target_os = "android")]
vazias! { _Unwind_Backtrace _Unwind_GetIP _Unwind_GetIPInfo _Unwind_GetCFA _Unwind_FindEnclosingFunction _Unwind_GetRegionStart
    _Unwind_GetTextRelBase _Unwind_GetDataRelBase _Unwind_GetLanguageSpecificData _Unwind_SetGR _Unwind_SetIP _Unwind_Resume
    _Unwind_RaiseException _Unwind_DeleteException _Unwind_VRS_Get _Unwind_VRS_Set __gnu_unwind_frame }
