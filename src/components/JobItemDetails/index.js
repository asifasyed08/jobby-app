import {Component} from 'react'
import Loader from 'react-loader-spinner'
import Cookies from 'js-cookie'
import Header from '../Header'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {
    jobData: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobData()
  }

  getJobData = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {match} = this.props
    const {id} = match.params
    const jwtToken = Cookies.get('jwt_token')
    const response = await fetch(`https://apis.ccbp.in/jobs/${id}`, {
      headers: {Authorization: `Bearer ${jwtToken}`},
    })
    if (response.ok) {
      const data = await response.json()
      const job = data.job_details
      const similar = data.similar_jobs
      this.setState({
        jobData: {
          companyLogoUrl: job.company_logo_url,
          companyWebsiteUrl: job.company_website_url, // For Test Case 32
          title: job.title,
          rating: job.rating,
          location: job.location,
          employmentType: job.employment_type,
          packagePerAnnum: job.package_per_annum,
          jobDescription: job.job_description,
          skills: job.skills.map(s => ({name: s.name, imageUrl: s.image_url})),
          lifeAtCompany: {
            description: job.life_at_company.description,
            imageUrl: job.life_at_company.image_url,
          },
        },
        similarJobs: similar.map(j => ({
          id: j.id,
          companyLogoUrl: j.company_logo_url,
          title: j.title,
          rating: j.rating,
          location: j.location,
          employmentType: j.employment_type,
          jobDescription: j.job_description,
        })),
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderJobDetailsView = () => {
    const {jobData, similarJobs} = this.state
    const {
      companyLogoUrl,
      companyWebsiteUrl,
      title,
      rating,
      location,
      employmentType,
      packagePerAnnum,
      jobDescription,
      skills,
      lifeAtCompany,
    } = jobData
    
    return (
      <div className="job-details-view">
        <div className="job-details-card">
          <div className="company-logo-title-container">
            <img src={companyLogoUrl} alt="job details company logo" />
            <div className="title-rating-container">
              <h1 className="title">{title}</h1>
              <p className="rating">{rating}</p>
            </div>
          </div>
          <p>{location}</p>
          <p>{employmentType}</p>
          <p>{packagePerAnnum}</p>
          <hr />
          <div className="description-link-container">
            <h1>Description</h1>
            <a href={companyWebsiteUrl} target="_blank" rel="noreferrer">Visit</a>
          </div>
          <p className="description">{jobDescription}</p>
          <h1>Skills</h1>
          <ul className="skills-list">
            {skills.map(skill => (
              <li key={skill.name}>
                <img src={skill.imageUrl} alt={skill.name} />
                <p>{skill.name}</p>
              </li>
            ))}
          </ul>
          <h1>Life at Company</h1>
          <div className="life-at-company-container">
            <p>{lifeAtCompany.description}</p>
            <img src={lifeAtCompany.imageUrl} alt="life at company" />
          </div>
        </div>

        <h1>Similar Jobs</h1>
        <ul className="similar-jobs-list">
          {similarJobs.map(job => (
            <li key={job.id} className="similar-job-item">
              <img src={job.companyLogoUrl} alt="similar job company logo" />
              <h1>{job.title}</h1>
              <p>{job.rating}</p>
              <h1>Description</h1>
              <p>{job.jobDescription}</p>
              <p>{job.location}</p>
              <p>{job.employmentType}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderApiStatus = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.inProgress: return this.renderLoadingView()
      case apiStatusConstants.success: return this.renderJobDetailsView()
      case apiStatusConstants.failure:
        return (
          <div className="failure-view">
            <img src="https://assets.ccbp.in/frontend/react-js/failure-img.png" alt="failure view" />
            <h1>Oops! Something Went Wrong</h1>
            <p>We cannot seem to find the page you are looking for</p>
            <button type="button" onClick={this.getJobData}>Retry</button>
          </div>
        )
      default: return null
    }
  }

  render() {
    return (
      <>
        <Header />
        {this.renderApiStatus()}
      </>
    )
  }
}

export default JobItemDetails