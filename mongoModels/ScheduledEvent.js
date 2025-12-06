const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const ScheduledEventSchema = new Schema(
    {
        // name of cron(i.e. deleteSingleBooking, deleteGroupBooking,...)
        name: {
            type: mongoose.SchemaTypes.String,
            required: true,
        },

        // which can include the id of that entity.
        data: {
            type: mongoose.SchemaTypes.Mixed,
        },

        // startTime of the cron.
        startTime: {
            type: mongoose.SchemaTypes.Date,
            required: true,
        },

        // is it recurring cron.
        isRecurring: {
            type: mongoose.SchemaTypes.Boolean,
            default: false,
        },

        // after n number of days next cron need to execute.
        duration: {
            type: mongoose.SchemaTypes.Number,
        },

        // last date on which cron has run.
        lastExecuted: {
            type: mongoose.SchemaTypes.Date,
            default: null,
        },

        deletedAt: {
            type: mongoose.SchemaTypes.Date,
            default: null,
        },
    },
    { timestamps: true }
);

const ScheduledEvent = mongoose.model('ScheduledEvent', ScheduledEventSchema);
module.exports = ScheduledEvent;
