import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <footer className="w-full text-gray-500 mt-20 border-t border-gray-200 pt-8">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start gap-10 px-4 md:px-8">
        <div className="md:max-w-md">
          <img className="h-9 mb-4" src={assets.logo} alt="logo"/>
          <p className="text-sm">
            Experience the power of AI with Arcalyze. <br />Transform your content creation with our suite of premium AI tools. Write articles, generate images, and enhance your workflow.
          </p>
        </div>
        <div className="mt-8 md:mt-0">
          <h2 className="font-semibold mb-5 text-gray-800">Company</h2>
          <ul className="text-sm space-y-2">
            <li><a href="#">Home</a></li>
            <li><a href="#">About us</a></li>
            <li><a href="#">Contact us</a></li>
            <li><a href="#">Privacy policy</a></li>
          </ul>
        </div>
      </div>
      <p className="pt-8 text-center text-xs md:text-sm pb-5 border-t border-gray-200 mt-8">
        Copyright 2025 © ArcyDev. All Right Reserved.
      </p>
    </footer>
  )
}

export default Footer
