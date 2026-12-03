import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { getPosts } from '@/lib/cms'

async function HomeBlogs() {
    const posts = await getPosts(3) // Fetch the latest 3 blog posts
    return (
        <div>
            <section className="home-blogs-section section-pad">
                <div className="container">
                    <div className="home-section-heading" data-reveal>
                        <div>
                            <div className="mars-eyebrow">
                                <span className="eyebrow-beacon" />
                                <span>Latest Blogs</span>
                            </div>
                            <h2 className="section-title">Latest Blogs
                                <br />
                                <span className="text-mars">
                                    Check Our Latest Blogs
                                </span>
                            </h2>
                        </div>
                        <div>
                            <p className="section-subtitle text-muted mb-5">
                                Discover the latest insights, trends, and updates from our team of experts. Our blogs cover a wide range of topics, including technology, business strategies, and industry news, providing valuable information to help you stay informed and ahead of the curve.
                            </p>
                            <Link className="button button-mars-quote w-full mt-5" href="/insights">
                                <span>Check All Blogs</span>
                                <ArrowUpRight size={15} aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {posts.map((post, index) => (
                            <Link
                                key={post.id}
                                href={`/insight/${post.slug}`}
                                className={`blog-card group relative flex flex-col overflow-hidden rounded-2xl ${index === 0
                                        ? 'md:row-span-2 min-h-[400px] md:min-h-[500px]'
                                        : 'min-h-[240px]'
                                    }`}
                                data-reveal
                            >
                                {typeof post.coverImage === 'object' &&
                                    post.coverImage !== null &&
                                    typeof post.coverImage.url === 'string' && (
                                        <img
                                            src={post.coverImage.url}
                                            alt={post.title}
                                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                        />
                                    )}

                                {/* Default gradient */}
                                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black via-black/80 via-35% to-transparent to-85%" />

                                {/* Hover gradient */}
                                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/95 via-black/75 to-black/30 opacity-0 transition-opacity duration-700 ease-in-out group-hover:opacity-100" />

                                {/* Content */}
                                <div className="relative z-10 mt-auto p-6 text-white">
                                    <h3
                                        className={`font-semibold transition-all duration-500 ${index === 0 ? 'text-3xl' : 'text-xl'
                                            }`}
                                    >
                                        {post.title}
                                    </h3>

                                    <p className="mt-3 max-h-0 translate-y-6 overflow-hidden text-sm opacity-0 text-muted transition-all duration-500 ease-out group-hover:max-h-40 group-hover:translate-y-0 group-hover:opacity-100 md:text-base">
                                        {post.excerpt}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}

export default HomeBlogs