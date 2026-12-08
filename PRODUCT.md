# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Guests.** Mostly French families and groups planning a summer holiday on the Mar Menor, plus some English- and Spanish-speaking travellers. They compare the two houses, check dates and price, and send a booking request.
- **Owners.** Delphine & Christophe run the back-office on a laptop, a few times a week. They approve or refuse requests, mark stays as paid, set seasonal prices, moderate reviews and manage who has access.

## Product Purpose

A booking site and back-office for two real holiday houses in Los Alcázares (Murcia): Casa DaNa and Casa CasAy. Guests book directly with the owners, without going through a platform. Success is a guest who finds the right house and dates and sends a request, and owners who can handle bookings, prices and reviews without help.

## Positioning

You book straight with the hosts. No platform fees, and a personal contact with the people who own the houses. Do not claim a lower price than Airbnb or Booking.com. That has not been decided.

## Operating Context

- A booking is a request. The owners approve or refuse it by hand, and payment is recorded manually ("Marquer payée"), not taken online.
- The guest is e-mailed when a request is received, approved, refused or cancelled, and the owners are e-mailed on each new request (`apps/api/internal/platform/email/booking.go`). Admin confirmations can say so.
- Some bookings arrive from Airbnb and Booking.com and are entered in the back-office with their source.
- Prices: a low-season base rate per house, season rules, per-date overrides, plus a cleaning fee and a concierge fee charged once per stay.

## Capabilities and Constraints

- Guest site in French first, with English and Spanish (paraglide).
- Back-office: reservations, pricing, reviews, history, owner and access management.
- Open gaps: `min_nights` is set in the back-office but not enforced on the public booking form. No admin screen writes per-date price overrides yet.

## Brand Commitments

- Names: "Casa DaNa" and "Casa CasAy", hosted "chez Delphine & Christophe", region "Mar Menor · Murcie".

## Evidence on Hand

- Ratings, review counts and testimonials come only from reviews approved in the back-office. With no reviews, show 0 or hide the block. Never invent a rating, a review or a signed quote.
- Verifiable facts (sleeps, surface, distances, region) may be stated as fixed copy.

## Product Principles

1. The hosts are the product. The site should feel like dealing with the owners, not with a platform.
2. Nothing invented. Every number and every voice on the site is real.
3. The back-office serves two non-specialist owners. Clear states and plain French beat density and power-user features.
4. Booking is a request, not a checkout. Never imply instant confirmation or online payment.
