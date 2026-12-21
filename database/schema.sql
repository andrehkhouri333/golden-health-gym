-- Reconstructed for an empty, local coursework database. No historical rows.
-- Payment card table intentionally removed.

CREATE TABLE `contact` (
  `messageid` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `message` varchar(500) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `is_read` tinyint(4) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `dynstore` (
  `dynstoreid` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `product_name` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` varchar(255) NOT NULL,
  `amount` int(11) NOT NULL,
  `image` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `products` (
  `productid` int(11) NOT NULL,
  `product_name` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` varchar(255) NOT NULL,
  `image` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `store` (
  `storeid` int(11) NOT NULL,
  `userid` int(11) NOT NULL,
  `product_name` varchar(50) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `amount` int(11) NOT NULL,
  `size_flavor` varchar(50) NOT NULL,
  `color` varchar(50) NOT NULL,
  `image` varchar(255) NOT NULL,
  `is_active` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `gender` enum('male','female') NOT NULL,
  `dob` date NOT NULL,
  `height` decimal(5,2) NOT NULL,
  `weight` decimal(5,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

ALTER TABLE `contact`
  ADD PRIMARY KEY (`messageid`),
  ADD KEY `userid` (`userid`);

ALTER TABLE `dynstore`
  ADD PRIMARY KEY (`dynstoreid`),
  ADD KEY `userid` (`userid`);

ALTER TABLE `products`
  ADD PRIMARY KEY (`productid`);

ALTER TABLE `store`
  ADD PRIMARY KEY (`storeid`),
  ADD KEY `userid` (`userid`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `contact`
  MODIFY `messageid` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `dynstore`
  MODIFY `dynstoreid` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `products`
  MODIFY `productid` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `store`
  MODIFY `storeid` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `contact`
  ADD CONSTRAINT `contact_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `users` (`id`);

ALTER TABLE `dynstore`
  ADD CONSTRAINT `dynstore_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `users` (`id`);

ALTER TABLE `store`
  ADD CONSTRAINT `store_ibfk_1` FOREIGN KEY (`userid`) REFERENCES `users` (`id`);
