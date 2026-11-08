## My system:  TractoShare: Farm Equipment Rental

**Developer:** Jenny Mabao (BSIT-3D)

### The problem in my own words
A farmers' cooperative in Sta. Lumina has only 2 tractors and 1 rice thresher for 60 farmers. Farmers book a rent equipment personally. However, other farmers may also request to rent the same equipment on the same dates. Some farmers as well have forgotten to pay their rental fees. Because of this, the cooperative has difficulties on keeping track each of bookings and payments.

### Roles
| Role | What they can do |
| --- | --- |
| Cooperative Member | View available equipment, request bookings, and view their own bookings and payments |
| Cooperative Manager | Manage equipment, approve or reject booking requests, record payments, and monitor unpaid rentals. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| Equipment | id, equipment_name, rental_rate, availability |
| Bookings | id, member_id, equipment_id, start_date, end_date, status |
| Payments | id, booking_id, amount, payment_date, payment_status |

### Key feature
The system checks if the equipment is already booked on the selected dates to prevent double bookings. It also keeps track of unpaid rentals so the manager can easily see which farmers still need to pay.

### Rules (who can do what)
- Cooperative members can only view their own bookings and payments.
- Only the cooperative manager can add, edit, and delete equipment, approve bookings, and record payments.
- The system will not allow a booking if the same equipment is already approved for the selected dates.
``` 