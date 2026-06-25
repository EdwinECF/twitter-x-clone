import { tweetsData } from './data.js'
import { v4 as uuidv4 } from 'https://jspm.dev/uuid';
const replyInput = document.getElementById('reply-input')
const tweetReplyBtn = document.getElementById('tweet-reply-btn')
const xBtn = document.getElementById('x-btn')
let currentUuid = ''
let currentDeleteTweetId = ''
let currentDeleteReplyId = ''

document.addEventListener('click', function(e){
    const tweetBox = e.target.closest('.tweet-inner')
    if(e.target.dataset.like){
       handleLikeClick(e.target.dataset.like) 
    }
    else if(e.target.dataset.retweet){
        handleRetweetClick(e.target.dataset.retweet)
    }
    else if(e.target.dataset.reply){
        handleReplyClick(e.target.dataset.reply)
    }
    else if(e.target.id === 'tweet-btn'){
        handleTweetBtnClick()
    }
    else if(e.target.dataset.replyId){
        const replyElement = e.target.closest('.tweet-reply')
        handleOptions(e.target.dataset.replyId, e.target.dataset.tweetId, replyElement)
    }
    else if(tweetBox && tweetBox.dataset.boxthread){
        handleRepliesClick(tweetBox.dataset.boxthread)        
    }
    else if(e.target.dataset.deleteReply){
        deleteReply()
    }
    
})
 
function handleLikeClick(tweetId){ 
    const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]

    if (targetTweetObj.isLiked){
        targetTweetObj.likes--
    }
    else{
        targetTweetObj.likes++ 
    }
    targetTweetObj.isLiked = !targetTweetObj.isLiked
    render()
}

function handleRetweetClick(tweetId){
    const targetTweetObj = tweetsData.filter(function(tweet){
        return tweet.uuid === tweetId
    })[0]
    
    if(targetTweetObj.isRetweeted){
        targetTweetObj.retweets--
    }
    else{
        targetTweetObj.retweets++
    }
    targetTweetObj.isRetweeted = !targetTweetObj.isRetweeted
    render() 
}

function handleReplyClick(replyId){
    currentUuid = replyId
    document.getElementById('reply-modal').style.display = 'flex'
}
xBtn.addEventListener('click', function(){
    document.getElementById('reply-modal').style.display = 'none'
})
tweetReplyBtn.addEventListener('click', function(){
    const targetTweetObj = tweetsData.find(function(tweet){
        return tweet.uuid === currentUuid
    })
    if (replyInput.value.trim()){
        targetTweetObj.replies.unshift({
            handle: `@Scrimba ✅`,
            profilePic: `images/scrimbalogo.png`,
            tweetText: `${replyInput.value}`,
            uuid: uuidv4(),
            isMine : true,
        })
    }
    
    render()
    replyInput.value = ''
    document.getElementById('reply-modal').style.display = 'none'
    document.getElementById(`replies-${currentUuid}`).classList.remove('hidden')  
})

function handleRepliesClick(contentId){
    document.getElementById(`replies-${contentId}`).classList.toggle('hidden')
}

function handleOptions(replyId, tweetId, replyElement){
    replyElement.querySelector('.options-menu').classList.toggle('hidden')

    currentDeleteTweetId = tweetId
    currentDeleteReplyId = replyId

}
function deleteReply(){
   
     const targetTweetObj = tweetsData.find(function(tweet){
        return tweet.uuid === currentDeleteTweetId
    })
    
    targetTweetObj.replies.forEach(function(reply, index){
        if(reply.isMine){
            if (reply.uuid === currentDeleteReplyId){
                targetTweetObj.replies.splice(index, 1) 
            }
        }
    })
    render()   
}

function handleTweetBtnClick(){
    const tweetInput = document.getElementById('tweet-input')

    if(tweetInput.value){
        tweetsData.unshift({
            handle: `@Scrimba`,
            profilePic: `images/scrimbalogo.png`,
            likes: 0,
            retweets: 0,
            tweetText: tweetInput.value,
            replies: [],
            isLiked: false,
            isRetweeted: false,
            uuid: uuidv4()
        })
    render()
    tweetInput.value = ''
    }
    
}

function getFeedHtml(){
    let feedHtml = ``
    
    tweetsData.forEach(function(tweet){
        
        let likeIconClass = ''
        
        if (tweet.isLiked){
            likeIconClass = 'liked'
        }
        
        let retweetIconClass = ''
        
        if (tweet.isRetweeted){
            retweetIconClass = 'retweeted'
        }
        
        let repliesHtml = ''
        
        if(tweet.replies.length > 0){
            tweet.replies.forEach(function(reply){
                repliesHtml+=`
<div class="tweet-reply">
    <div class="tweet-inner">
        <img src="${reply.profilePic}" class="profile-pic">
            <div>
                <i class="fa-solid fa-ellipsis" data-reply-id="${reply.uuid}" data-tweet-id="${tweet.uuid}"></i>
                <div class="options-menu hidden">
                    <button data-delete-reply="${reply.uuid}" class="delete-reply">Delete</button>
                </div>
                <p class="handle">${reply.handle}</p>
                <p class="tweet-text">${reply.tweetText}</p>
            </div>
        </div>
</div>
`
            })
        }
        
          
        feedHtml += `
<div class="tweet">
    <div class="tweet-inner" data-boxthread="${tweet.uuid}">
        <img src="${tweet.profilePic}" class="profile-pic">
        <div>
            <p class="handle">${tweet.handle}</p>
            <p class="tweet-text">${tweet.tweetText}</p>
            <div class="tweet-details">
                <span class="tweet-detail">
                    <i class="fa-regular fa-comment-dots"
                    data-reply="${tweet.uuid}"
                    ></i>
                    ${tweet.replies.length}
                </span>
                <span class="tweet-detail">
                    <i class="fa-solid fa-heart ${likeIconClass}"
                    data-like="${tweet.uuid}"
                    ></i>
                    ${tweet.likes}
                </span>
                <span class="tweet-detail">
                    <i class="fa-solid fa-retweet ${retweetIconClass}"
                    data-retweet="${tweet.uuid}"
                    ></i>
                    ${tweet.retweets}
                </span>
            </div>   
        </div>            
    </div>
    <div class="hidden" id="replies-${tweet.uuid}">
        ${repliesHtml}
    </div>   
</div>
`
   })
   return feedHtml 
}

function render(){
    document.getElementById('feed').innerHTML = getFeedHtml()
}

render()

