package br.cidadedalua;

import java.io.File;
import java.nio.file.Files;
import java.util.Arrays;

/** Confere no computador a mesma ponte que o celular usa: pede cada arquivo ao Rust e compara com o original. */
public class Jogo {
    static { System.loadLibrary("cidade"); }
    static native byte[] arquivo(byte[] caminho);
    static native byte[] tipo(byte[] caminho);
    static native boolean guarda(byte[] pasta, byte[] dados);
    static native byte[] le(byte[] pasta);

    static int n = 0;
    static void certo(boolean b, String q) { if (!b) { System.err.println("ERRO: " + q); System.exit(1); } n++; }
    static void anda(File f, String c) throws Exception {
        if (f.isDirectory()) { for (File x : f.listFiles()) anda(x, c + "/" + x.getName()); return; }
        certo(Arrays.equals(Files.readAllBytes(f.toPath()), arquivo(c.getBytes("UTF-8"))), c);
    }
    public static void main(String[] a) throws Exception {
        anda(new File(a[1]), "");
        certo(arquivo("/nao-existe".getBytes("UTF-8")) == null, "arquivo que nao existe");
        certo("text/css".equals(new String(tipo("/jogo.css".getBytes("UTF-8")))), "tipo");
        byte[] p = a[0].getBytes("UTF-8"), d = "{\"a\":\"ação\"}".getBytes("UTF-8");
        certo(guarda(p, d) && Arrays.equals(le(p), d), "salvar");
        System.out.println("ponte conferida: " + n + " itens iguais");
        if (a.length < 3) return;
        com.sun.net.httpserver.HttpServer s = com.sun.net.httpserver.HttpServer.create(new java.net.InetSocketAddress("localhost", Integer.parseInt(a[2])), 0);
        s.createContext("/", x -> {
            byte[] c = x.getRequestURI().getPath().getBytes("UTF-8"), b = arquivo(c);
            x.getResponseHeaders().set("Content-Type", new String(tipo(c)));
            x.sendResponseHeaders(b == null ? 404 : 200, b == null ? -1 : b.length);
            if (b != null) x.getResponseBody().write(b);
            x.close();
        });
        s.start();
    }
}
