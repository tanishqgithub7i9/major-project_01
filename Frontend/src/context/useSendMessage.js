// import React, { useState } from "react";
// import useConversation from "../zustand/useConversation.js";
// import axios from "axios";
// const useSendMessage = () => {
//   const [loading, setLoading] = useState(false);
//   const { messages, setMessage, selectedConversation } = useConversation();
//   const sendMessages = async (message) => {
//     setLoading(true);
//     try {
//       const res = await axios.post(
//         `/api/message/send/${selectedConversation._id}`,
//         { message }
//       );
//       setMessage([...messages, res.data]);
//       setLoading(false);
//     } catch (error) {
//       console.log("Error in send messages", error);
//       setLoading(false);
//     }
//   };
//   return { loading, sendMessages };
// };

// export default useSendMessage;


// import React, { useState } from "react";
// import useConversation from "../zustand/useConversation.js";
// import axios from "axios";

// const useSendMessage = () => {
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const { messages, setMessage, selectedConversation } = useConversation();

//   const sendMessages = async (message) => {
//   try {
//     setLoading(true);
//     setError(null);

//     const res = await axios.post(
//       `/api/message/send/${selectedConversation._id}`,
//       { message }
//     );

//     setMessage([...messages, res.data]);

//     return true; // ✅ success

//   } catch (error) {
//     setError(error.response?.data?.error || "Something went wrong");
//     return false; // ❌ failed
//   } finally {
//     setLoading(false);
//   }
// };

//   return { loading, error, sendMessages };
// };

// export default useSendMessage;


import { useState } from "react";
import useConversation from "../zustand/useConversation.js";
import axios from "axios";

const useSendMessage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { messages, setMessage, selectedConversation } = useConversation();

 const sendMessages = async (message) => {
  if (!selectedConversation?._id) return false;

  try {
    setLoading(true);
    setError(null);

    const res = await axios.post(
      `/api/message/send/${selectedConversation._id}`,
      { message }
    );

    setMessage([...messages, res.data]);

    return true;

  } catch (error) {
    setError(error.response?.data?.error || "Something went wrong");
    return false;

  } finally {
    setLoading(false);
  }
};


  return { loading, error, sendMessages };
};

export default useSendMessage;
