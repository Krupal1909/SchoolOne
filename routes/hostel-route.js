var hostelCont = require('../controller/hostel/hostel-controller');
var roomAllocation = require('../controller/hostel/hostel-room-allocation');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/hostelListKendo', validateUser, authPermission([modules.utility_hostels_view]), hostelCont.GetAllHostelServerSide);
    app.post('/hostelRoomListKendo', validateUser, authPermission([modules.utility_hostels_redirect_to_hostels_rooms]), hostelCont.GetAllHostelRoomsByHostelId);
    app.get('/hostelList/:branchId', validateUser, hostelCont.GetAllHostel);
    app.post('/manageHostel', validateUser, authPermission([modules.utility_hostels_add, modules.utility_hostels_edit, modules.utility_hostels_delete]), hostelCont.ManageHostel);
    app.post('/manageHostelRoom', validateUser, authPermission([modules.utility_hostels_redirect_to_hostels_rooms_manage]), hostelCont.ManageHostelRoom);
    app.post('/hostelRoomBulkImport', validateUser, authPermission([modules.utility_hostels_redirect_to_hostels_rooms_manage]), hostelCont.HostelRoomBulkInsert);
    app.post('/allocateHostelRoom', validateUser, authPermission([modules.utility_hostels_redirect_to_hostels_rooms_allocate_hostels_room_allocate]), roomAllocation.allocateRoom);
    app.post('/removeRoomAllocation', validateUser, roomAllocation.removeRoomAllocation);
    app.get('/getNewRoomNumber/:hostelId', validateUser, hostelCont.GetNewRoomNumber);
    app.get('/getRoomAndAllocationDetails/:roomId', validateUser, authPermission([modules.utility_hostels_redirect_to_hostels_rooms_allocate_hostels_room_view]), roomAllocation.getAllHostelRoomAndAllocationDetails);
};
