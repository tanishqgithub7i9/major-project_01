// import React, { useState } from "react";
// import { IoSend } from "react-icons/io5";
// import useSendMessage from "../../context/useSendMessage.js";

// function Typesend() {
//   const [message, setMessage] = useState("");
//   const { loading, sendMessages } = useSendMessage();

//   const handleSubmit = async (e) => {
//     console.log(e);
//     e.preventDefault();
//     await sendMessages(message);
//     setMessage("");
//   };

//   return (
//     <form onSubmit={handleSubmit}>
    
//       <div className="flex justify-around items-center transform translate-y-[-10px]" >
        
//         <div className=" w-[70%]">
//           <input
//             type="text"
//             placeholder="Type here..."
//             value={message}
            
//             onChange={(e) => setMessage(e.target.value)}
//             className=" grow border border-white bg-black/60 rounded-xl outline-none  h-12 w-full pl-3 "
//           />
//         </div>
//         <button>
//           <IoSend className="text-3xl" />
//         </button>
//       </div>
//     </form>
//   );
// }

// export default Typesend;

import React, { useState } from "react";
import { IoSend } from "react-icons/io5";
import useSendMessage from "../../context/useSendMessage.js";

function Typesend() {
  const [message, setMessage] = useState("");

  // 👇 error bhi destructure karo
  const { loading, error, sendMessages } = useSendMessage();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim()) return; // empty message block

    const success = await sendMessages(message);

    // ✅ sirf tab clear karo jab success ho
    if (success) {
      setMessage("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex justify-around items-center transform translate-y-[-10px]">

        <div className="w-[70%]">
          <input
            type="text"
            placeholder="Type here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="border border-white bg-black/60 rounded-xl outline-none h-12 w-full pl-3"
          />
        </div>

        {/* 🔥 loading pe disable */}
        <button
          type="submit"
          disabled={loading}
          className="disabled:opacity-50"
        >
          {loading ? (
            <span className="text-sm text-gray-400">Checking...</span>
          ) : (
            <IoSend className="text-3xl" />
          )}
          {error && (
        <p className="text-red-500 text-sm mt-2 ml-3">
          {error}
        </p>
      )}
        </button>

      </div>

      {/* 🔥 error show karo */}
      
    </form>
  );
}

export default Typesend;
