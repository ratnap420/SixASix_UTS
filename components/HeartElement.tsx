// *********************
// Role: Wishlist icon with quantity (header)
// Version: 1.1 (disable prefetch)
// *********************

"use client";
import { useWishlistStore } from "@/app/_zustand/wishlistStore";
import Link from "next/link";
import React from "react";
import { FaHeart } from "react-icons/fa6";

const HeartElement = ({ wishQuantity }: { wishQuantity: number }) => {
  return (
    <div className="relative inline-block">
      <Link href="/wishlist" prefetch={false}>Wishlist</Link>
    </div>
  );
};

export default HeartElement;
