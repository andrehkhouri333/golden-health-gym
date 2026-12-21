# Golden Health GYM

A responsive fitness and e-commerce website that combines gym course information, a fitness product catalog, shopping carts, member accounts, a community product listing area, contact forms, and an administrative interface.

Developed collaboratively for the Web Programming course at An-Najah National University (2024/2025).

<p align="center">
  <img src="docs/screenshots/home.jpeg" width="800" alt="Original Golden Health GYM home page">
</p>

## Features

- Responsive home page and fitness course pages.
- Storefront for sportswear, footwear, accessories, and gym equipment.
- Shopping cart with quantity and item management.
- Member registration, sign-in, and profile management.
- Dynamic store for member-managed product listings and images.
- Administrative tools for managing users, products, and contact messages.
- Simulated checkout (no actual payment or collection of card data).

## Technologies

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Backend | PHP |
| Database | MySQL / MariaDB |
| Database access | MySQLi and PDO |
| Development | Local PHP web server, phpMyAdmin or MySQL-compatible client |

## Application Structure

```mermaid
flowchart TD
    UI[HTML / CSS / JavaScript]
    API[PHP endpoints]
    DB[(MySQL / MariaDB)]
    IMG[Local product images]
    UI -->|HTTP requests| API
    API -->|SQL queries| DB
    API --> IMG
```

### Database

The portfolio schema includes five relational tables:

| Table | Purpose |
|---|---|
| `users` | Member records and password hashes |
| `products` | Administrative product catalog |
| `store` | Shopping cart items |
| `dynstore` | Member-managed product listings |
| `contact` | Contact messages |

The original payment-card table was intentionally omitted. The SQL contains no historical customer records.

## Repository Structure

```text
.
├── index.html            # Landing page
├── pages/                # Course, store, profile, admin, and contact pages
├── styles/               # CSS stylesheets
├── scripts/              # Client-side JavaScript
├── php/                  # Server-side endpoints and database configuration
├── database/schema.sql   # Empty local database schema
├── docs/screenshots/     # Original home page screenshot
├── tools/                # Optional local administrator setup
└── photos/, videos/, ... # Original interface media
```

## Local Setup

### Requirements

- PHP 8.x with MySQLi, PDO MySQL, and Fileinfo extensions
- MySQL or MariaDB
- A browser
- Optional: XAMPP, or another local PHP and MySQL-compatible development installation

### 1. Prepare the database

Create an empty database named `ghg` and import [database/schema.sql](database/schema.sql) using phpMyAdmin or another MySQL-compatible client.

### 2. Configure the connection

The application reads `GHG_DB_HOST`, `GHG_DB_NAME`, `GHG_DB_USER`, and `GHG_DB_PASSWORD` from the environment. Defaults match a typical local XAMPP development installation. For a differently configured database, set your own local connection values; do not commit credentials.

Alternatively, create an ignored file `php/db.local.php` that returns a PHP array with keys `host`, `name`, `user`, and `password`.

### 3. Start the site locally

From the project root, run:

```bash
php -S 127.0.0.1:8000 -t .
```

On Windows with XAMPP, if PHP is not on PATH:

```powershell
& "C:\xampp\php\php.exe" -S 127.0.0.1:8000 -t .
```

Open <http://127.0.0.1:8000> and register using synthetic information.

For optional local admin setup, set `GHG_ADMIN_PASSWORD` to a unique demo password of at least 12 characters and run `php tools/create-demo-admin.php`. The script creates a synthetic admin only if one does not already exist.

## Portfolio Preparation and Limitations

This repository represents an academic prototype, not a production application.

- Removed historical database rows, IDE configuration, original hard-coded admin password, and historical user-uploaded product images.
- Moved database settings to local configuration and introduced password hashing for newly created accounts.
- Replaced checkout with a simulation: no financial data is collected, transmitted, or stored.
- Disabled legacy email/password recovery because it did not implement verified ownership.
- Added local-only checks to PHP endpoints and basic session checks to selected workflows.

The legacy code still requires a security review and further integration testing, especially for administrative access, inputs, uploads, and cart workflows. Run on a loopback interface only and use synthetic data. Do not expose the PHP application to the public internet. The original media are retained for local demonstration; verify their reuse rights before publishing the repository.

The JavaScript files pass syntax checks and relative HTML asset paths were checked. The application was smoke-tested locally using PHP 8.4.29 and MariaDB 10.11.20. Full integration and security testing remain pending.

## Credits

Created as a team university project. The original web interface, store, and database design were developed by the project team; the portfolio version includes the cleanup and safety changes documented above.
