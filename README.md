# Laércio Moda Atacado — Catálogo digital

Catálogo web mobile-first para atacado de roupas: vitrine de produtos com variações de cor, montagem de pedido respeitando quantidade mínima e envio do pedido pronto.

> Prévia de catálogo atacadista com os 26 produtos e preços reais do catálogo da loja (conferidos em 27/12/2026), montada para apresentação. A loja ainda não adotou esta página.

## Stack
HTML, CSS e JavaScript puro, deploy estático na Vercel (`vercel.json`).

## Funcionalidades
- Grade de produtos com busca/filtros e troca de cor/foto em tempo real
- Carrinho de pedido com quantidade mínima de atacado
- Layout responsivo pensado para celular (onde o lojista compra)
- Pedido final formatado para envio

## Como rodar
Sirva a pasta com qualquer servidor estático (`npx serve .`).

## Imagens
A pasta `imagens/` contém as 123 fotos de produtos utilizadas no aplicativo (WebP otimizado). O arquivo `mapeamento-imagens.json` liga cada um dos 26 produtos e suas 124 variações de cor à foto exata em `imagens/<hash>.webp`; o `js/app1.js` já aponta cada produto/cor para a respectiva imagem.
