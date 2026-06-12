<style>
    * { box-sizing: border-box; }
    body {
        margin: 0;
        background: #eff6ff;
        color: #020617;
        font-family: Figtree, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    header {
        position: sticky;
        top: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        border-bottom: 1px solid #bfdbfe;
        background: rgb(255 255 255 / 0.92);
        padding: 10px clamp(16px, 6vw, 76px);
        backdrop-filter: blur(14px);
    }
    .brand {
        display: inline-flex;
        min-width: 0;
        align-items: center;
        gap: 10px;
        color: inherit;
        text-decoration: none;
    }
    .brand img {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        object-fit: cover;
    }
    .brand strong,
    .brand small {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .brand strong {
        font-size: 20px;
        font-weight: 900;
    }
    .brand small {
        max-width: 360px;
        color: #2563eb;
        font-weight: 800;
    }
    main {
        width: min(1200px, calc(100% - 32px));
        margin: 0 auto;
        padding: 34px 0 56px;
    }
    .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(280px, 0.95fr);
        gap: 26px;
        align-items: center;
        border-radius: 18px;
        background: #fff;
        padding: clamp(14px, 3vw, 28px);
        box-shadow: 0 20px 50px rgb(37 99 235 / 0.1);
    }
    .hero > img {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 14px;
        object-fit: cover;
        background: #dbeafe;
    }
    .eyebrow {
        margin: 0 0 10px;
        color: #2563eb;
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.22em;
        text-transform: uppercase;
    }
    h1 {
        margin: 0;
        font-size: clamp(30px, 5vw, 56px);
        line-height: 1.05;
        letter-spacing: 0;
    }
    p {
        color: #475569;
        line-height: 1.7;
    }
    .meta {
        color: #0f172a;
        font-weight: 800;
    }
    .button {
        display: inline-flex;
        min-height: 42px;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        background: #2563eb;
        padding: 0 20px;
        color: #fff;
        font-weight: 900;
        text-decoration: none;
        white-space: nowrap;
    }
    section + section {
        margin-top: 36px;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 16px;
    }
    .card {
        overflow: hidden;
        border: 1px solid #bfdbfe;
        border-radius: 12px;
        background: #fff;
        color: inherit;
        text-decoration: none;
    }
    .card img {
        display: block;
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        background: #dbeafe;
    }
    .card strong,
    .card span {
        display: block;
        padding: 0 12px;
    }
    .card strong {
        padding-top: 12px;
        font-size: 16px;
        line-height: 1.35;
    }
    .card span {
        padding-top: 6px;
        padding-bottom: 14px;
        color: #475569;
        font-size: 14px;
        line-height: 1.55;
    }
    @media (max-width: 820px) {
        header {
            padding-inline: 14px;
        }
        .brand small {
            display: none;
        }
        main {
            padding-top: 16px;
        }
        .hero,
        .grid {
            grid-template-columns: 1fr;
        }
    }
</style>
