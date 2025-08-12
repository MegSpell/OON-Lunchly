/** Reservation for Lunchly */

const moment = require("moment");
const db = require("../db");

/** A reservation for a party */
class Reservation {
  constructor({ id, customerId, numGuests, startAt, notes }) {
    this.id = id;
    this.customerId = customerId; // set-once
    this.numGuests = numGuests;   // >= 1
    this.startAt = startAt;       // valid Date
    this.notes = notes;           // normalize to ""
  }

  /** number of guests */
  set numGuests(val) {
    if (val < 1) throw new Error("Cannot have fewer than 1 guest.");
    this._numGuests = val;
  }
  get numGuests() {
    return this._numGuests;
  }

  /** start time */
  set startAt(val) {
    // accept Date or parseable string
    const d = val instanceof Date ? val : new Date(val);
    if (!(d instanceof Date) || isNaN(d)) throw new Error("Not a valid startAt.");
    this._startAt = d;
  }
  get startAt() {
    return this._startAt;
  }

  /** formatted start time for templates */
  get formattedStartAt() {
    return moment(this.startAt).format("MMMM Do YYYY, h:mm a");
  }

  /** notes: keep blank string, not NULL */
  set notes(val) {
    this._notes = val || "";
  }
  get notes() {
    return this._notes;
  }

  /** customer id: can only set once */
  set customerId(val) {
    if (this._customerId && this._customerId !== val) {
      throw new Error("Cannot change customer ID");
    }
    this._customerId = val;
  }
  get customerId() {
    return this._customerId;
  }

  /** all reservations for a customer */
  static async getReservationsForCustomer(customerId) {
    const results = await db.query(
      `SELECT id,
              customer_id AS "customerId",
              num_guests  AS "numGuests",
              start_at    AS "startAt",
              notes       AS "notes"
         FROM reservations
        WHERE customer_id = $1
        ORDER BY start_at`,
      [customerId]
    );
    return results.rows.map(r => new Reservation(r));
  }

  /** insert or update this reservation */
  // async save() {
  //   if (this.id === undefined) {
  //     const result = await db.query(
  //       `INSERT INTO reservations (customer_id, num_guests, start_at, notes)
  //        VALUES ($1, $2, $3, $4)
  //        RETURNING id`,
  //       [this.customerId, this.numGuests, this.startAt, this.notes]
  //     );
  //     this.id = result.rows[0].id;
  //   } else {
  //     await db.query(
  //       `UPDATE reservations
  //           SET num_guests = $1,
  //               start_at   = $2,
  //               notes      = $3
  //         WHERE id = $4`,
  //       [this.numGuests, this.startAt, this.notes, this.id]
  //     );
  async save() {
    if (this.id === undefined) {
      const result = await db.query(
        `INSERT INTO reservations (customer_id, start_at, num_guests, notes)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [this.customerId, this.startAt, this.numGuests, this.notes || ""]
      );
      this.id = result.rows[0].id;
    } else {
      await db.query(
        `UPDATE reservations
         SET customer_id = $1,
             start_at    = $2,
             num_guests  = $3,
             notes       = $4
         WHERE id = $5`,
        [this.customerId, this.startAt, this.numGuests, this.notes || "", this.id]
      );
    }
  }
}

module.exports = Reservation;






//STARTER CODE:

// /** Reservation for Lunchly */

// const moment = require("moment");

// const db = require("../db");


// /** A reservation for a party */

// class Reservation {
//   constructor({id, customerId, numGuests, startAt, notes}) {
//     this.id = id;
//     this.customerId = customerId;
//     this.numGuests = numGuests;
//     this.startAt = startAt;
//     this.notes = notes;
//   }

//   /** formatter for startAt */

//   getformattedStartAt() {
//     return moment(this.startAt).format('MMMM Do YYYY, h:mm a');
//   }

//   /** given a customer id, find their reservations. */

//   static async getReservationsForCustomer(customerId) {
//     const results = await db.query(
//           `SELECT id, 
//            customer_id AS "customerId", 
//            num_guests AS "numGuests", 
//            start_at AS "startAt", 
//            notes AS "notes"
//          FROM reservations 
//          WHERE customer_id = $1`,
//         [customerId]
//     );

//     return results.rows.map(row => new Reservation(row));
//   }
// }


// module.exports = Reservation;
