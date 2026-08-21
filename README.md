# Fit Vôlei de Praia — Site institucional

Landing page estática (HTML + CSS + JS puro, sem build) para a escolinha de vôlei de praia
e futevôlei **Fit Vôlei de Praia**, em Brasília/DF.

Todo o site converge para um único objetivo: **agendar a aula experimental gratuita** via WhatsApp.

---

## Como rodar localmente

Basta abrir o `index.html` no navegador. Para evitar bloqueios do navegador com arquivos locais,
prefira subir um servidor simples:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

---

## ⚙️ O que PRECISA ser preenchido antes de publicar

Tudo o que muda de verdade está em um único arquivo: **[assets/js/config.js](assets/js/config.js)**

```js
window.FIT_VOLEI = {
  whatsapp: "5561000000000",              // ← número real (DDI+DDD, só dígitos)
  telefoneExibicao: "(61) 90000-0000",    // ← como aparece escrito no rodapé
  instagram: "fitvoleidepraia",           // ← perfil sem @
  endereco: "Endereço da escola — Brasília, DF",
  mapaBusca: "Fit Vôlei de Praia, Brasília - DF"
};
```

Ao salvar, atualizam-se automaticamente: os ~20 botões de WhatsApp (cada um com uma mensagem
pré-escrita diferente conforme a seção), os links do Instagram, o endereço, o link "traçar rota"
e o mapa incorporado.

### Conteúdo que ainda está com dado de exemplo no `index.html`

| Onde | O que conferir |
| --- | --- |
| Faixa de números (`.stats`) | 500 alunos / 8 anos / 30 torneios / 6 turmas — **trocar pelos números reais** |
| Horários (`#horarios`) | grade completa das turmas, níveis e dias |
| Turma infantil | idade mínima (hoje: 7 anos) — no FAQ e na tabela |
| Eventos (`#eventos`) | datas estão como "—". Preencher dia/mês e nome do torneio |
| Depoimentos (`#depoimentos`) | trocar pelos depoimentos reais, com nome do aluno |
| FAQ — plano mensal | hoje diz "consulte valores"; se quiser, publicar a tabela de preços |
| Atendimento | horários no rodapé e na seção Localização |

---

## 📷 Fotos

As imagens ainda não existem no repositório — enquanto não forem enviadas, cada espaço mostra
um placeholder "📷 foto em breve" (nada quebra no layout).

Coloque os arquivos com **exatamente estes nomes**:

```
assets/img/hero.jpg                    (foto/print de treino — fundo da 1ª tela, ~1920x1080)
assets/img/quem-somos.jpg              (turma reunida, vertical 4:5)
assets/img/areia.jpg                   (treino na areia, vertical 4:5)
assets/img/og-capa.jpg                 (capa p/ WhatsApp e redes, 1200x630)

assets/img/estrutura/quadras.jpg
assets/img/estrutura/iluminacao.jpg
assets/img/estrutura/convivencia.jpg
assets/img/estrutura/estacionamento.jpg
assets/img/estrutura/equipamentos.jpg

assets/img/galeria/01.jpg  ...  assets/img/galeria/08.jpg   (quadradas, 1:1)
```

Dica: exporte em JPG com largura máxima de 1600px e qualidade ~75% para o site carregar rápido
no 4G — a maior parte das visitas virá do celular, pelo Instagram.

---

## Estrutura da página

1. Hero — logo, frase de impacto e os 3 botões (agendar / localização / WhatsApp)
2. Faixa de prova social — "X alunos já passaram pela Fit Vôlei"
3. Quem somos
4. Nossos diferenciais
5. Modalidades (vôlei, futevôlei, infantil, competitivo, condicionamento)
6. Por que treinar na areia?
7. Horários e turmas (tabela que vira cartões no celular)
8. Estrutura (mosaico de fotos)
9. Depoimentos
10. Galeria
11. Eventos e torneios
12. Faixa CTA — aula experimental gratuita
13. Localização com mapa
14. Perguntas frequentes
15. Rodapé + botão flutuante de WhatsApp

---

## Detalhes técnicos

- Sem dependências, sem build, sem framework. Só `index.html`, um CSS e dois JS.
- Responsivo de 320px até desktop; tabela de horários vira cartões no celular.
- Acessibilidade: skip link, foco visível, `aria-*` no menu e no FAQ, respeito a
  `prefers-reduced-motion`.
- SEO básico: title, description, canonical e Open Graph prontos (ajustar a URL do `canonical`
  e do `og:image` quando o domínio estiver definido).
- Fontes via Google Fonts (Barlow Condensed + Inter).

## Publicação

Qualquer hospedagem de arquivos estáticos serve — GitHub Pages, Netlify, Vercel ou a hospedagem
que já existir. Não há etapa de build: publica-se o conteúdo da pasta como está.

---

## 🐳 Container / OpenShift

Imagem baseada em `php:8.3-apache`, já ajustada para as regras do OpenShift:

- **não roda como root** (`USER 1001`);
- funciona com **UID arbitrário** — tudo pertence ao grupo root (GID 0) e é gravável pelo grupo,
  que é como o OpenShift executa o pod por padrão (`restricted-v2` SCC);
- escuta na **porta 8080** (portas abaixo de 1024 exigiriam root);
- logs no stdout/stderr; nada é gravado fora de `/tmp`;
- `/health.php` disponível para os probes.

### Build e teste local

```bash
docker build -t fitvolei-site:latest .

# roda simulando o UID aleatório que o OpenShift atribui
docker run --rm -p 8080:8080 --user 1000670000:0 fitvolei-site:latest
# http://localhost:8080
```

### Publicando no OpenShift

```bash
# opção 1 — build dentro do cluster, a partir do repositório
oc new-build --name fitvolei-site --strategy=docker --binary
oc start-build fitvolei-site --from-dir=. --follow
oc new-app fitvolei-site
oc expose service/fitvolei-site           # cria a Route
oc patch route fitvolei-site -p '{"spec":{"tls":{"termination":"edge","insecureEdgeTerminationPolicy":"Redirect"}}}'

# opção 2 — imagem já publicada em um registry
oc new-app --name fitvolei-site <registry>/<org>/fitvolei-site:latest
oc expose service/fitvolei-site
```

Probes sugeridos no Deployment:

```yaml
ports:
  - containerPort: 8080
readinessProbe:
  httpGet: { path: /health.php, port: 8080 }
  initialDelaySeconds: 3
livenessProbe:
  httpGet: { path: /health.php, port: 8080 }
  initialDelaySeconds: 10
```

> Observação: o site é 100% estático — o PHP está aí para o `/health.php` e para permitir
> páginas dinâmicas no futuro. Se quiser uma imagem bem menor, dá para trocar por nginx/Caddy.

### Arquivos

- [Dockerfile](Dockerfile)
- [docker/apache-openshift.conf](docker/apache-openshift.conf) — porta, PID em `/tmp`, logs, headers de segurança, gzip e cache
- [docker/000-default.conf](docker/000-default.conf) — VirtualHost na 8080
- [health.php](health.php)
