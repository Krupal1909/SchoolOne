/* eslint-disable no-console */
global.schedulerRegistry = {};

const { CronJob } = require('cron');
const { schoolMealEvent } = require('./lib/service.js');
const ScheduledEvent = require('../mongoModels/ScheduledEvent.js');
const common = require('../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const { feesReminderEvent } = require('./lib/fees-reminder-service.js');

// eslint-disable-next-line no-unused-vars
const mainJob = new CronJob(
    '*/10 * * * * *',
    async function () {
        const min30Later = await common.getUTCDateComponents({ dateObj: new Date(), addMinutes: 1 });
        const now = (await common.getUTCDateComponents({ dateObj: new Date() })).utcDateTime;

        var dbEvents = await ScheduledEvent.find({
            _id: {
                $nin: Object.keys(global.schedulerRegistry),
            },
            startTime: {
                $lte: min30Later.utcDateTime,
                // $gte: now.utcDateTime,
            },
        });

        if (dbEvents.length === 0) {
            return true;
        }

        for (const event of dbEvents) {
            console.log('Cron Scheduled:', event.name);
            addCron(event, now);
        }
    },
    null,
    true
);

async function scheduleEvent(data) {
    try {
        if (data.isRecurring && !data.duration) {
            return {
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Duration is required for recurring scheduler.',
            };
        }
        await ScheduledEvent.create(data);
        return {
            status: HttpStatusCode.OK,
        };
    } catch (err) {
        return {
            status: HttpStatusCode.BAD_REQUEST,
            message: err?.message,
        };
    }
}

async function existEventInDB(Id, EventName) {
    const exist = await ScheduledEvent.aggregate([
        {
            $match: {
                deletedAt: null,
                name: EventName,
                'data.id': Id,
            },
        },
    ]);
    return exist && exist.length > 0 ? true : false;
}
async function addCron(event, now) {
    try {
        if (checkExist(event._id)) return true;

        const job = new CronJob(
            event.startTime,
            function () {
                triggerEvent(event, now);
            },
            null,
            true
        );
        addToRegistry(event._id, job);
    } catch (error) {
        // console.error('Add Cron :', error?.message);
        //? executing cron right now when date is passed
        triggerEvent(event, event.startTime);
        return true;
    }
}

function checkExist(eventId) {
    return global.schedulerRegistry[eventId];
}

function addToRegistry(id, job) {
    global.schedulerRegistry[id] = job;
}

function removeFromRegistry(id) {
    if (checkExist(id)) {
        // global.schedulerRegistry[id].stop();
        delete global.schedulerRegistry[id];
    }
}
async function afterSchedulerSuccess(event, now) {
    try {
        if (checkExist(event._id)) {
            removeFromRegistry(event._id);
        }
        if (event?.isRecurring === true) {
            const nextExecution = await common.getUTCDateComponents({ dateObj: event.startTime, addDays: event.duration });
            await ScheduledEvent.updateOne(
                {
                    // _id: ObjectId.createFromHexString(event._id),
                    _id: event._id,
                },
                {
                    lastExecuted: now,
                    startTime: nextExecution.utcDateTime,
                }
            );
        } else {
            await ScheduledEvent.deleteOne({
                // _id: ObjectId.createFromHexString(event._id),
                _id: event._id,
            });
        }
    } catch (err) {
        console.error('afterSchedulerSuccess error: ', err.message);
        return true;
    }
}

async function triggerEvent(event, now) {
    try {
        let response = null;

        switch (event?.name) {
            case 'SchoolMealEvent':
                response = await schoolMealEvent(event);
                break;
            case 'FeesReminderEvent':
                response = await feesReminderEvent(event);
                break;
            default:
                break;
        }

        if (response && response.status === HttpStatusCode.OK) {
            await afterSchedulerSuccess(event, now);
        } else {
            removeFromRegistry(event._id);
        }

        return true;
    } catch (error) {
        console.error('Trigger event error: ', error?.message);
        removeFromRegistry(event._id);
        return true;
    }
}

// eslint-disable-next-line no-unused-vars
const testModule = async () => {
    const afterOneMIn = await common.getUTCDateComponents({ dateObj: new Date(), addMinutes: 1 });
    const afterTwoMIn = await common.getUTCDateComponents({ dateObj: new Date(), addMinutes: 2 });

    scheduleEvent({ name: 'test', data: { id: Math.random() }, startTime: afterOneMIn.utcDateTime });
    scheduleEvent({ name: 'test', data: { id: Math.random() }, startTime: afterTwoMIn.utcDateTime });
};
// testModule();

module.exports = {
    scheduleEvent,
    existEventInDB,
};
