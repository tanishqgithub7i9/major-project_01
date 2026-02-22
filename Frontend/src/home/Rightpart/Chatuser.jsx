import React from "react";
import useConversation from "../../zustand/useConversation.js";
import { useSocketContext } from "../../context/SocketContext.jsx";
import { CiMenuFries } from "react-icons/ci";

// import profile from "../../../public/user.jpg"; // getting photo from public folder.

function Chatuser() {
  const { selectedConversation } = useConversation();
  const { onlineUsers } = useSocketContext();
  const getOnlineUsersStatus = (userId) => {
    return onlineUsers.includes(userId) ? "Online" : "Offline";
  };

  // console.log(selectedConversation.fullname);
  return (
    <div>
      <div className="relative flex items-center h-[8%] justify-center gap-4 text-white  hover:bg-teal-400 duration-300 pt-1 pb-1">
      <label
        htmlFor="my-drawer-2"
        className="btn btn-ghost drawer-button lg:hidden absolute left-5"
      >

        <CiMenuFries className="text-white text-xl" />
      </label>
      <div className="flex space-x-3 items-center justify-center h-[8vh] ">
        <div className="avatar online">
          <div className="w-16 rounded-full">
            <img src="/user.jpg"/>
          </div>
        </div>
        
        <div>
          <h1 className="text-xl">{selectedConversation.fullname}</h1>
          <span className="text-sm">
            {getOnlineUsersStatus(selectedConversation._id)}
          </span>
        </div>
      
      </div>

    </div>
    <hr />
    </div>
    
  

  );
}

export default Chatuser;
