// *********************
// Role: Cart icon and quantity (header)
// Version: 1.1 (disable prefetch)
// *********************

"use client";
import Link from "next/link";
import React from "react";
import { FaCartShopping } from "react-icons/fa6";
import { useProductStore } from "@/app/_zustand/store";

const CartElement = () => {
  const { allQuantity } = useProductStore();

  return (
    <div className="relative inline-block">
      <Link href="/cart" prefetch={false} aria-label="Open cart" title="Cart">
        <FaCartShopping className="text-2xl text-black" />
        <span
          className="block w-6 h-6 bg-blue-600 text-white rounded-full
                     flex justify-center items-center absolute -top-4 -right-5"
          aria-live="polite"
        >
          {allQuantity}
        </span>
      </Link>
    </div>
  );
};

export default CartElement;
