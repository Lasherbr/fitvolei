# =============================================================================
# Fit Vôlei de Praia — imagem para OpenShift
#
# Requisitos atendidos:
#   - Não roda como root (USER numérico 1001)
#   - Suporta UID arbitrário: tudo pertence ao grupo root (GID 0) e é
#     gravável pelo grupo, que é como o OpenShift executa o pod
#   - Escuta na porta 8080 (portas < 1024 exigem root)
#   - Logs no stdout/stderr, nada gravado fora de /tmp
# =============================================================================
FROM php:8.3-apache

LABEL org.opencontainers.image.title="fitvolei-site" \
      org.opencontainers.image.description="Site institucional da Fit Vôlei de Praia" \
      org.opencontainers.image.licenses="UNLICENSED"

ENV APACHE_DOCUMENT_ROOT=/var/www/html \
    APACHE_RUN_DIR=/tmp \
    APACHE_LOCK_DIR=/tmp \
    APACHE_PID_FILE=/tmp/apache2.pid

COPY docker/apache-openshift.conf /etc/apache2/conf-available/zzz-openshift.conf
COPY docker/000-default.conf      /etc/apache2/sites-available/000-default.conf

RUN set -eux; \
    # php.ini de produção
    mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"; \
    printf 'expose_php = Off\n' > "$PHP_INI_DIR/conf.d/zz-hardening.ini"; \
    # Apache: porta 8080, módulos e confs
    printf 'Listen 8080\n' > /etc/apache2/ports.conf; \
    a2enmod headers deflate expires rewrite; \
    a2enconf zzz-openshift; \
    a2disconf other-vhosts-access-log; \
    # Diretórios que o Apache toca precisam ser graváveis pelo GID 0
    mkdir -p /var/run/apache2 /var/lock/apache2; \
    chgrp -R 0 /var/run/apache2 /var/lock/apache2 /var/log/apache2 /var/www; \
    chmod -R g=u /var/run/apache2 /var/lock/apache2 /var/log/apache2 /var/www; \
    # /etc/passwd gravável pelo grupo: permite que o UID arbitrário se registre
    chgrp 0 /etc/passwd && chmod g=u /etc/passwd

WORKDIR /var/www/html

# Conteúdo do site (GID 0 + gravável pelo grupo, padrão OpenShift)
COPY --chown=1001:0 --chmod=664 index.html health.php ./
COPY --chown=1001:0 assets ./assets

# Normaliza permissões: dono 1001, grupo root, nada gravável por "outros"
RUN set -eux; \
    chown -R 1001:0 /var/www/html; \
    find /var/www/html -type d -exec chmod 2775 {} +; \
    find /var/www/html -type f -exec chmod 0664 {} +

USER 1001
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD php -r '$c=@file_get_contents("http://127.0.0.1:8080/health.php"); exit($c && str_contains($c,"ok") ? 0 : 1);'

CMD ["apache2-foreground"]
